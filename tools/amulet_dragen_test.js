// Proefrit voor het amulet om Amirs hals (AMU, notities/amulet-dragen.md). Twee delen, naast elkaar:
// 1. elk frame uit amulet.json (665) uit het spel naast dezelfde tekening van de proefpagina (notities/proeven/amulet-dragen):
//    hetzelfde plaatje, en de gloed nooit over iets wat voor het amulet langs gaat of ver buiten het amulet; ook de
//    winkelstokken, de outfits (de pleister over de gesp op kleur) en de frames zonder plek (niets getekend).
// 2. in de sandbox: Equip en Take off, slang en schorpioen, slapend, half, vol en wakker, de bewegingen met de speer en de
//    stokken, beide kanten op, versteend, het onthouden (stil: geen frame opnieuw) en geen trage filters.
// 3. Torch (de vuurspuwer, VA) in de sandbox: elk beeld uit vuur.json met en zonder amulet, met de gewone, zware en witte fakkel en in
//    elke outfit, de plek op het doek, de knoppen van AMU_VUUR, en rennend, springend, slaand en spuwend, beide kanten op.
//   node tools/amulet_dragen_test.js [map voor de afdrukken] [frames,mkuki,stokken,vuur]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null;
const soorten = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': soorten[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
});
let fout = 0;
const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
const fouten = new Set();
const luister = page => {
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/status of 404|net::ERR/.test(m.text())) fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400 && /amir|shani/.test(new URL(r.url()).pathname.slice(1))) fouten.add(r.status() + ' ' + r.url()); });
};
const spel = async (browser, maat) => {
  const page = await browser.newPage({ viewport: maat }); luister(page);
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof startSandbox === 'function' && typeof amuletFrame === 'function');
  await page.waitForTimeout(1000);
  return page;
};
if (shots) fs.mkdirSync(shots, { recursive: true });

// ---- 1. elk frame naast de proefpagina ----
async function elkFrame(browser, deel, delen){
  const page = await spel(browser, { width: 640, height: 360 });
  await page.evaluate(async () => {
    skinZet(null); skinLijstLaad('mkuki'); mkSkinVoorladen(); vachtBakLijst();
    const T = window.T = {};
    T.st = (s, b, w) => ({ s, b: b || null, n: w ? 7 : 0, w: !!w });
    const wacht = f => new Promise((ok, nee) => { const t0 = performance.now(); (function k(){ if (f()) ok(); else if (performance.now() - t0 > 60000) nee(new Error('wachten duurt te lang: ' + f)); else setTimeout(k, 40); })(); });
    T.wacht = wacht;
    await wacht(() => mkWarmKlaar() && VACHT_BAK.klaar);
    await wacht(() => amuletKlaar('mk', MK_OUTFIT.lijst[0]) & amuletKlaar('stok', null));
    T.beeld = src => { const im = new Image(); im.src = (src.startsWith('speerworp') ? 'amir runc/amir_sprites/design/amir/' : 'karakters/amir/') + src + '.png'; return im.decode().then(() => im); };   // de worpframes staan nog in de oude map
    T.pix = (c, W, H) => { const d = document.createElement('canvas'); d.width = W; d.height = H; const g = d.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; };
    // de code van de proefpagina, los van het spel
    const html = await (await fetch('notities/proeven/amulet-dragen/index.html')).text(), teken = await (await fetch('notities/proeven/amulet-dragen/teken.js')).text();
    const script = html.split('<script>')[1].split('</' + 'script>')[0].split('async function toon')[0].replace("'../../../karakters/amir/'", "'karakters/amir/'");
    T.proef = await new Function(teken + script + ';return Promise.all([js("amulet/amulet.json"), js("mkuki_spel/los.json"), js("mkuki_spel/lijst.json")]).then(([a, l, x]) => { D = a; L = l; lijst = new Set(x); return frame; });')();
  });
  const alle = await page.evaluate(() => Object.keys(AMU.data)), stukken = alle.filter((_, i) => i % delen === deel);
  const kop = 'frames ' + (deel + 1) + ' van ' + delen + ': ';
  const uit = await page.evaluate(async sls => {
    const slecht = [], lek = [], leeg = []; let n = 0, ergste = 0;
    for (const sl of sls){
      const stok = AMU_STOK.test(sl), kl = stok ? null : MK_OUTFIT.lijst[0], im = await T.beeld(sl), schoor = n++ % 2 ? 'schorpioen' : 'slang';
      if (kl && !sl.startsWith('mkuki_spel')) await T.wacht(() => mkSkinVan(im, 'mkuki') && mkLosBeeld(mkSkinVan(im, 'mkuki'), im._skinRel, kl, null, null));
      const cv = broekBeeld(im, im, kl, null, null, { st: T.st(schoor), wie: 'proef' });
      if (cv === im || !(cv instanceof HTMLCanvasElement)){ leeg.push(sl); continue; }
      const W = cv.width, H = cv.height, a = T.pix(cv, W, H), p = T.pix(await T.proef(sl, schoor, true), W, H);
      let som = 0; for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 40 || p[i + 3] > 40){ const v = Math.max(Math.abs(a[i] * a[i + 3] - p[i] * p[i + 3]), Math.abs(a[i + 1] * a[i + 3] - p[i + 1] * p[i + 3]), Math.abs(a[i + 3] - p[i + 3]) * 255) / 255; if (v > 40) som++; }
      ergste = Math.max(ergste, som); if (som > 12) slecht.push([sl, som]);
      // de gloed: wakker tegen slapend. Nergens waar iets voor het amulet ligt, en niet ver erbuiten
      const w = T.pix(broekBeeld(im, im, kl, null, null, { st: T.st(schoor, schoor === 'slang' ? 'fosfor' : 'schorpioen', true), wie: 'proef' }), W, H);
      const d = AMU.data[sl], m = d.m ? T.pix(AMU.masker.get(sl), W, H) : null, L = MK_LOS.data.frames[sl + '.png'];
      const bo = d.l === 'o' && L && L.b ? T.pix(mkSkinLaad(KLEIN + SKIN.soorten.mkuki + sl + '_boven.png'), W, H) : null;
      let over = 0, licht = 0;
      for (let j = 0, i = 0; i < a.length; i += 4, j++){ if (Math.abs(w[i] - a[i]) + Math.abs(w[i + 1] - a[i + 1]) + Math.abs(w[i + 2] - a[i + 2]) < 12) continue;
        licht++; const x = j % W, y = (j - x) / W;
        if ((m && m[i + 3] > 250) || (bo && bo[i + 3] > 250) || Math.hypot(x - d.x * W, y - d.y * H) > d.w * W * 1.5) over++; }
      // (een enkele pixel op de rand van het masker komt van het verkleinen)
      if (over > 8 || (!licht && a.length)) lek.push([sl, over, licht]);
    }
    return { n, slecht, ergste, lek: lek.filter(x => x[1]), donker: lek.filter(x => !x[1]).map(x => x[0]), leeg };
  }, stukken);
  ok(kop + 'elk frame uit amulet.json krijgt het amulet', uit.n === stukken.length && !uit.leeg.length, { n: uit.n, leeg: uit.leeg.slice(0, 5) });
  ok(kop + 'elk frame is gelijk aan de proefpagina', !uit.slecht.length, { ergste: uit.ergste, slecht: uit.slecht.slice(0, 8), aantal: uit.slecht.length });
  ok(kop + 'de gloed blijft op het amulet en gaat nooit over een arm, stok of vuist', !uit.lek.length, { lek: uit.lek.slice(0, 8), zonderLicht: uit.donker });
  if (deel){ await page.close(); return; }
  const rest = await page.evaluate(async () => {
    const r = {}, am = { st: T.st('slang', 'knock', true), wie: 'proef' };
    // frames zonder plek, en de speerframes in het oude tenue: het beeld zelf, zonder amulet
    r.geenPlek = [];
    for (const sl of ['stokken/draaislag/draaislag_12', 'stokken/slag/slag_08']) if (!AMU.data[sl]){ const im = await T.beeld(sl); if (broekBeeld(im, im, null, null, null, am) !== im) r.geenPlek.push(sl); }
    const oud = await T.beeld('idle/idle_sp/idle_sp_00'); r.oudTenue = broekBeeld(oud, oud, null, null, null, am) === oud;
    const zonder = await T.beeld('stokken/staan/staan_00'); r.zonder = broekBeeld(zonder, zonder, null, null, null, null) === zonder;
    // de winkelstokken en Kovu: de regel van de gewone stokken
    r.skins = [];
    for (const s in STOK.skins){ const im = await T.beeld(STOK.skins[s].dir + 'staan/staan_00'); if (broekBeeld(im, im, null, null, null, am) === im) r.skins.push(s); }
    // de outfits van de stokken en van Mkuki, en de gesp: waar hij zat is de kleur nu die van de pleister
    r.outfits = [];
    for (const O of VACHT.outfits){ const kl = broekKleurVan(O.id); const im = await T.beeld('stokken/staan/staan_00'); await T.wacht(() => !kl || !kl.vacht || !stokLapWacht(im, kl)); if (broekBeeld(im, im, kl, null, null, am) === im) r.outfits.push(O.id); }
    for (const kl of MK_OUTFIT.lijst){ const im = await T.beeld('idle/idle_sp/idle_sp_03'); await T.wacht(() => { const c = broekBeeld(im, im, kl, null, null, am); return c !== im && c._bbMemo; }).catch(() => r.outfits.push(kl.id)); }
    return r;
  });
  ok('zonder amulet, zonder plek of in het oude tenue met de speer: niets getekend', !rest.geenPlek.length && rest.oudTenue && rest.zonder, rest);
  ok('ook met de winkelstokken, met Kovu en in elke outfit', !rest.skins.length && !rest.outfits.length);
  if (shots){
    const png = await page.evaluate(async () => {          // een blad: elke outfit, slapend en wakker
      const rij = [...MK_OUTFIT.lijst.map(k => [k, 'idle/idle_sp/idle_sp_03']), ...VACHT.outfits.map(o => [broekKleurVan(o.id), 'stokken/staan/staan_00'])];
      const c = document.createElement('canvas'); c.width = rij.length * 220; c.height = 640; const g = c.getContext('2d'); g.fillStyle = '#d8c39a'; g.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < rij.length; i++) for (const w of [0, 1]){ const [kl, sl] = rij[i], im = await T.beeld(sl), stok = sl.startsWith('stok');
        const b = broekBeeld(im, im, kl, null, null, { st: w ? T.st(stok ? 'schorpioen' : 'slang', stok ? 'schorpioen' : 'fosfor', true) : T.st(stok ? 'schorpioen' : 'slang'), wie: 'blad' });
        const mx = stok ? 281 : 297, my = stok ? 230 : 150; g.drawImage(b, mx - 110, my - 160, 220, 320, i * 220, w * 320, 220, 320); }
      return c.toDataURL(); });
    fs.writeFileSync(path.join(shots, 'blad_outfits.png'), Buffer.from(png.split(',')[1], 'base64'));
  }
  await page.close();
}

// ---- 2. in de sandbox ----
async function rit(browser, stok){
  const naam = stok ? 'stokken' : 'mkuki', page = await spel(browser, { width: 1920, height: 1080 });
  await page.evaluate(() => startSandbox());
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  if (stok) await page.evaluate(() => { if (!sbStokken) document.getElementById('sbstokken').click(); });
  await page.waitForTimeout(800);
  if (!stok) await page.evaluate(() => { spearFound = true; spear = true; spearX = null; });   // de speer in de hand
  const snap = async n => { if (shots) await page.screenshot({ path: path.join(shots, naam + '_' + n + '.png') }); };
  // telt wat er echt getekend wordt: elke keer dat mijn doek met het amulet op het spelcanvas komt
  await page.evaluate(() => { window.tel = { n: 0, bouw: 0, frames: new Set() };
    const oud = amuletBeeld; amuletBeeld = function(A){ tel.n++; tel.frames.add(A.sleutel); return oud.apply(this, arguments); };
    const l = amuletZicht; amuletZicht = function(){ tel.bouw++; return l.apply(this, arguments); }; });
  const telling = () => page.evaluate(() => { const r = { n: tel.n, bouw: tel.bouw, frames: [...tel.frames] }; tel.n = tel.bouw = 0; tel.frames.clear(); return r; });
  await page.evaluate(() => document.querySelector('.sbward[data-ward="slang"]').click());
  await page.waitForTimeout(300);
  ok(naam + ': in de tas nog niet om zijn hals', (await telling()).n === 0);
  ok(naam + ': en dan zijn de maskers nog niet geladen', await page.evaluate(() => !AMU.rij.mk && !AMU.rij.stok));
  await page.evaluate(() => wardEquip(wardAlle()[0].id)); 
  const er = await page.waitForFunction(() => tel.n > 0, null, { timeout: 20000 }).then(() => true, () => false);
  ok(naam + ': Equip, en hij hangt om zijn hals', er);
  await page.waitForTimeout(500); await snap('stil_slapend');
  const stand = (s, b, n, w) => page.evaluate(([s, b, n, w]) => { wardZet(null); wardZet(Object.assign(wardNieuw(s), { b, n, w, aan: true })); }, [s, b, n, w]);
  for (const [n, s, b, k, w] of [['schorpioen_slapend', 'schorpioen', null, 0, false], ['slang_half', 'slang', 'zwart', 4, false], ['schorpioen_half', 'schorpioen', 'schorpioen', 4, false],
    ['schorpioen_vol', 'schorpioen', 'schorpioen', 7, false], ['schorpioen_wakker', 'schorpioen', 'schorpioen', 7, true], ['slang_wakker', 'slang', 'fosfor', 7, true]]){
    await stand(s, b, k, w); await page.waitForTimeout(250); await snap('stil_' + n); }
  // onthouden: stil wordt een frame hooguit een keer opgebouwd, niet elk beeld
  { await telling(); await page.evaluate(() => { filterTraagTot = 0; }); await page.waitForTimeout(1500); const t = await telling(), traag = await page.evaluate(() => filterTraagTot);
    ok(naam + ': geen trage filters per beeld', traag === 0, traag);
    if (!stok) ok(naam + ': stil wordt het frame onthouden, alleen de gloed elk beeld', t.n > 5 && t.bouw < t.n * 0.8, { beelden: t.n, gebouwd: t.bouw }); }
  const doe = async (n, toetsen, ms, na = 700) => {
    await telling();
    for (const k of toetsen){ await page.keyboard.down(k); await page.waitForTimeout(n === 'slag' ? 10 : 90); }
    await page.waitForTimeout(ms); if (n === 'slag') await page.keyboard.up('f');          // een tik is de slag, vasthouden de worp
    if (n === 'slag') await page.waitForTimeout(150);
    await snap(n);
    for (const k of toetsen.slice().reverse()) await page.keyboard.up(k);
    await page.waitForTimeout(na);
    const t = await telling(); return [...new Set(t.frames.map(f => f.split('|')[0].replace(/\/[^/]*$/, '')))];
  };
  const gezien = {};
  for (const [n, k, ms, na] of [['links', ['ArrowLeft'], 500], ['rechts', ['ArrowRight'], 500], ['spring', ['ArrowUp'], 150, 1000], ['buk', ['ArrowDown'], 500], ['sluip', ['ArrowDown', 'ArrowLeft'], 500],
    ['rol', ['v'], 150, 1200], ['slag', ['f'], 1, 900], ['buk_slag', ['ArrowDown', 'f'], 200, 900], ...(stok ? [['blok', ['c'], 400]] : [])]) gezien[n] = await doe(n, k, ms, na);
  for (const [n, f] of [['flex', 'emoteKies(1)'], ...(stok ? [] : [['duw', 'comboStart()']])]){ await telling(); await page.evaluate(f); await page.waitForTimeout(n === 'duw' ? 250 : 900); await snap(n); await page.waitForTimeout(1500);
    gezien[n] = [...new Set((await telling()).frames.map(x => x.split('|')[0].replace(/\/[^/]*$/, '')))]; }
  if (!stok){ gezien.worp = await doe('worp', ['f'], 900, 900); await page.evaluate(() => { jav = null; spearFound = true; spear = true; spearX = null; }); await page.waitForTimeout(300); }
  await page.keyboard.press('f'); await page.waitForTimeout(stok ? 330 : 120); await snap('slag_wakker'); await page.waitForTimeout(900);
  await stand('slang', null, 0, false);
  await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(600); await snap('ren_slapend'); await page.keyboard.up('ArrowLeft'); await page.waitForTimeout(500);
  await page.keyboard.press('f'); await page.waitForTimeout(stok ? 330 : 120); await snap('slag_slapend'); await page.waitForTimeout(900);
  ok(naam + ': rennend, springend, bukkend, sluipend en slaand hangt hij er', gezien.links.length && gezien.rechts.length && gezien.spring.length && gezien.buk.length && gezien.sluip.length && gezien.slag.some(x => /slag|aanval/.test(x)), gezien)
  if (!stok) ok(naam + ': ook in de rol, de flex, de duw en de worp', gezien.rol.some(x => /rol/.test(x)) && gezien.flex.some(x => /flex/.test(x)) && gezien.duw.some(x => /combo/.test(x)) && gezien.worp.some(x => /worp/.test(x)));
  // versteend: het hele beeld met het amulet
  await stand('slang', 'fosfor', 7, true);
  await telling(); await page.evaluate(() => { amirSteen = 1; }); await page.waitForTimeout(250); await snap('versteend');
  ok(naam + ': versteend kleurt het mee', await page.evaluate(() => !!amirSteenDoek && /slang$/.test(amirSteenDoek.sl))); await page.waitForTimeout(1200);
  // de val
  await telling(); await page.evaluate(s => neerSandbox(s), stok ? 'stok' : 'mk'); await page.waitForTimeout(900); await snap('neer_half'); await page.waitForTimeout(1900); await snap('neer_eind');
  ok(naam + ': in de val hangt hij er', (await telling()).frames.some(f => /beweging\/neer/.test(f))); await page.waitForTimeout(2000);
  // Take off
  await page.evaluate(() => wardAf()); await page.waitForTimeout(150); await telling(); await page.waitForTimeout(300);
  ok(naam + ': Take off, en hij is weg', (await telling()).n === 0); await snap('zonder');
  await page.close();
}
// ---- 3. Torch ----
async function torch(browser){
  const page = await spel(browser, { width: 1920, height: 1080 }), K = page.keyboard;
  await page.evaluate(() => startSandbox());
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.evaluate(() => { document.getElementById('sbvuur').click(); });
  await page.waitForFunction(() => vuurAan(), null, { timeout: 60000 }); await page.waitForTimeout(500);
  await page.evaluate(() => { window.tel = { n: 0, sets: new Set() }; const oud = amuletBeeld; amuletBeeld = function(A, b, img){ if (img._va && A.o === AMU.doeken.mij){ tel.n++; tel.sets.add(img._vaNaam.split('|')[1]); } return oud.apply(this, arguments); }; });
  const telling = () => page.evaluate(() => { const r = { n: tel.n, sets: [...tel.sets] }; tel.n = 0; tel.sets.clear(); return r; });
  await page.waitForTimeout(400);
  ok('torch: zonder amulet tekent hij er geen, en laadt hij niets', (await telling()).n === 0 && await page.evaluate(() => !AMU.rij.vuur));
  await page.evaluate(() => wardZet(Object.assign(wardNieuw('slang'), { b: 'fosfor', n: 7, w: true, aan: true })));
  ok('torch: met amulet hangt het om zijn hals', await page.waitForFunction(() => tel.n > 0, null, { timeout: 20000 }).then(() => true, () => false));
  const r = await page.evaluate(() => {
    const W = va.data.W, H = va.data.H, pix = c => { const d = document.createElement('canvas'); d.width = c.naturalWidth || c.width; d.height = c.naturalHeight || c.height; const g = d.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0); return g.getImageData(0, 0, d.width, d.height).data; };
    const st = { s: 'schorpioen', b: null, n: 0, w: false }, uit = { n: 0, geen: [], leeg: [], ver: [], toch: [], zonder: 0 };
    const kijk = (im, p, naam) => {
      const a = pix(im), k = broekBeeld(im, im, null, null, null, { st, wie: 'proef' });
      if (broekBeeld(im, im) !== im) uit.zonder++;
      if (!p){ if (k !== im) uit.toch.push(naam); uit.geen.push(naam); return; }
      if (k === im){ uit.leeg.push(naam); return; }
      const b = pix(k), bw = k.width; let n = 0, ver = 0;
      for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) > 40){ n++; const x = (i / 4) % bw, y = (i / 4 - x) / bw; if (Math.hypot(x / bw * W - p.x * W, y / k.height * H - p.y * H) > 32) ver++; }
      uit.n++; if (n < 25) uit.leeg.push(naam + ' ' + n); if (ver) uit.ver.push(naam + ' ' + ver);
    };
    for (const s in va.data.sets) va.data.sets[s].b.forEach((_, f) => kijk(vaDoek(s, f), AMU.vuur[s + '_' + String(f).padStart(2, '0')], s + f));
    for (const kl of VUUR_OUTFIT.lijst) for (const z of ['', 'z', 'w']) kijk(vaDoek('vecht', 3, kl, z), AMU.vuur.vecht_03, kl.id + z);
    const im = vaDoek('rust', 0), am = { st, wie: 'proef' }, plek = () => { const d = amuletFrame(im, null, am).d; return [Math.round(d.x * W * 10), Math.round(d.y * H * 10), +(d.w * W).toFixed(1)]; }, p0 = plek();
    Object.assign(AMU_VUUR, { x: 4, y: -3, maat: 1.5 }); AMU_VUUR.set.rust = [1, 1]; const p1 = plek(); Object.assign(AMU_VUUR, { x: 0, y: 0, maat: 1 }); delete AMU_VUUR.set.rust;
    uit.knop = [p1[0] - p0[0], p1[1] - p0[1], +(p1[2] / p0[2]).toFixed(2)]; return uit; });
  ok('torch: op elk beeld waar zijn borst te zien is staat het amulet, en alleen daar', r.n > 280 && !r.leeg.length && !r.ver.length && !r.toch.length, { n: r.n, zonderPlek: r.geen.length, leeg: r.leeg, ver: r.ver, toch: r.toch });
  ok('torch: zonder amulet blijft elk beeld zoals het was', r.zonder === 0, r.zonder);
  ok('torch: AMU_VUUR verschuift en vergroot hem', r.knop[0] === 50 && r.knop[1] === -20 && r.knop[2] === 1.5, r.knop);
  // in het spel, beide kanten op
  const gezien = new Set(); await page.evaluate(() => { filterTraagTot = 0; });
  for (const kant of ['ArrowLeft', 'ArrowRight']){
    const snap = async n => { if (shots) await page.screenshot({ path: path.join(shots, 'torch_' + (kant === 'ArrowLeft' ? 'l' : 'r') + '_' + n + '.png') }); };
    await page.evaluate(k => { world = 0; ph = 0; facing = k; invuln = 0; vsReset(); }, kant === 'ArrowLeft' ? -1 : 1); await telling();
    await page.waitForTimeout(300); await snap('staan');
    await K.down(kant); await page.waitForTimeout(500); await snap('ren'); await K.up(kant); await page.waitForTimeout(300);
    await K.press('ArrowUp', { delay: 60 }); await page.waitForTimeout(200); await snap('spring'); await page.waitForFunction(() => onGround && !jump); await page.waitForTimeout(300);
    await K.down('ArrowDown'); await page.waitForTimeout(600); await snap('buk'); await K.up('ArrowDown'); await page.waitForTimeout(500);
    await K.press('f', { delay: 30 }); await page.waitForTimeout(300); await snap('tik'); await page.waitForTimeout(900);
    await K.down('f'); await page.waitForTimeout(700); await snap('laden'); await K.up('f'); await page.waitForTimeout(250); await snap('spuw'); await page.waitForTimeout(900);
    await K.press('v', { delay: 30 }); await page.waitForTimeout(1300);
    for (const s of (await telling()).sets) gezien.add(s); }
  ok('torch: rennend, springend, bukkend, slaand en spuwend hangt hij er', ['ren', 'sprong', 'buk', 'laag', 'slag1', 'laden', 'spuw'].every(s => gezien.has(s) || s === 'spuw' && gezien.has('spuwvol')), [...gezien]);
  ok('torch: geen trage filters per beeld', await page.evaluate(() => filterTraagTot) === 0);
  await page.evaluate(() => { amirSteen = 1; }); await page.waitForTimeout(250);
  ok('torch: versteend kleurt het mee', await page.evaluate(() => !!amirSteenDoek && /^vuur.*slang$/.test(amirSteenDoek.sl))); await page.waitForTimeout(1200);
  await page.evaluate(() => wardAf()); await page.waitForTimeout(150); await telling(); await page.waitForTimeout(300);
  ok('torch: Take off, en hij is weg', (await telling()).n === 0);
  await page.close();
}
srv.listen(0, async () => {
  const browser = await chromium.launch();
  const wat = (process.argv[3] || 'frames,mkuki,stokken,vuur').split(',');   // het derde argument: alleen deze delen
  await Promise.all([...(wat.includes('frames') ? [0, 1].map(i => elkFrame(browser, i, 2)) : []), wat.includes('mkuki') && rit(browser, false), wat.includes('stokken') && rit(browser, true), wat.includes('vuur') && torch(browser)].filter(Boolean)
    .map(p => p.catch(e => ok('de proef liep door', false, String(e).slice(0, 400)))));
  ok('geen fouten in de console, geen 404', !fouten.size, [...fouten].slice(0, 6));
  await browser.close(); srv.close(); process.exit(fout ? 1 : 0);
});
