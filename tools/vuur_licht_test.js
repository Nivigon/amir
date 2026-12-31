// Blijft de vuurspuwer licht (vaVul, vfBak)? Drie dingen in Mwenge 10: elk beeld is gelijk aan dezelfde lagen op een vol doek, in alle
// outfits van een steekproef; zijn doeken samen blijven onder een grens; en de grote Blast hapert niet, ook niet na 12 s zonder vuur
// (dan heeft de browser het uitgepakte vel weggegooid). Tijden zonder grafische kaart. node tools/vuur_licht_test.js [--cb] [--shots map]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), CB = process.argv.includes('--cb'), si = process.argv.indexOf('--shots'), shots = si > 0 ? process.argv[si + 1] : null;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  let mis = 0; const ok = (naam, goed, info) => { if (!goed) mis++; console.log((goed ? 'OK   ' : 'FOUT ') + naam + '  ' + JSON.stringify(info)); };
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1536, height: 695 } }), fouten = new Set();
  page.on('pageerror', e => fouten.add(e.message)); page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  await page.addInitScript(cb => localStorage.setItem('amir.chromebook', cb), CB ? '1' : '0');
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof VUUR_10 !== 'undefined'); await page.waitForTimeout(1000);
  await page.evaluate(() => { const lv = Object.assign({}, VUUR_10, { spawns: [], tips: [] }); duoKeuzeDoor = true; setLevel(0, [lv]); beginPlay('normal'); });
  await page.waitForFunction(() => running && !laadWacht && vuurAan(), null, { timeout: 60000 }); await page.waitForTimeout(1500);
  const maat = await page.evaluate(() => {
    const mb = l => Math.round(l.reduce((s, c) => s + c.width * c.height * 4, 0) / 1e5) / 10, D = [...va.doek.values()];
    return { beelden: D.length, bijgesneden: mb([...new Set(D.map(c => c._u)), ...D.map(c => c._kop).filter(Boolean)]), vol: mb(D), aantalVol: va.vol.size, straal: mb(va.cel.straal || []), straalK: va.cel.straal && va.cel.straal.k, grond: mb(va.cel.grond || []) };
  });
  ok('geheugen in MB', maat.beelden > 300 && maat.bijgesneden + maat.vol + maat.straal + maat.grond < (CB ? 60 : 160) && maat.aantalVol <= 40, maat);
  for (const uit of [false, true]){
  const beeld = await page.evaluate(uit => {       // met de fakkel aan en uit (vaVuur): dezelfde lagen rechtstreeks op een vol doek, zonder bijsnijden
    const J = va.data; let n = 0, anders = 0, ergst = 0, wie = '';
    for (const set in J.sets) J.sets[set].b.forEach((e, f) => {
      const kl = VUUR_OUTFIT.lijst[f % 5 ? 0 : 2], S = J.sets[set], q = va.vel[set].naturalWidth / S.w, c = document.createElement('canvas');
      const nieuw = vaDoek(set, f, kl, uit ? 'u' : ''); c.width = nieuw.width; c.height = nieuw.height;
      const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.scale(VA_K, VA_K);
      const lijf = v => kl.zones ? g.drawImage(vaKleur(set, v, kl), v[4], v[5]) : g.drawImage(va.vel[set], v[0] * q, v[1] * q, v[2] * q, v[3] * q, v[4], v[5], v[2], v[3]);
      const ding = (naam, p, gx, gy) => { const I = J.items[naam]; g.save(); g.translate(p[0], p[1]); g.rotate(p[2] * Math.PI / 180); g.drawImage(uit && naam.startsWith('fakkel_') ? vaFakkelItem(naam, '', true) : va.item[naam], -gx, -gy, I.w, I.h); g.restore(); };
      const fak = () => { const m = 'fakkel_' + e.f[3], I = J.items[m]; ding(m, e.f, I.g[0], I.g[1]); };
      const kal = () => { const m = e.k[3] ? 'kalebas_open' : 'kalebas_dicht', I = J.items[m]; ding(m, e.k, (e.k[5] - I.o[0]) * I.s, (e.k[6] - I.o[1]) * I.s); };
      if (e.k && e.k[4]) kal(); if (e.f && e.f[4]) fak(); lijf(e.l); if (e.k && !e.k[4]) kal(); if (e.f && !e.f[4]) fak(); if (e.v) lijf(e.v);
      const t = document.createElement('canvas'); t.width = c.width; t.height = c.height; const tg = t.getContext('2d', { willReadFrequently: true }); tg.drawImage(nieuw, 0, 0);
      const a = g.getImageData(0, 0, c.width, c.height).data, b = tg.getImageData(0, 0, c.width, c.height).data; let m = 0;
      const K = nieuw._kop, buiten = i => { if (!K) return false; const x = (i >> 2) % c.width - nieuw._kx, y = ((i >> 2) / c.width | 0) - nieuw._ky; return x < 0 || y < 0 || x >= K.width || y >= K.height; };   // de steel komt uit het beeld met de fakkel aan (iets anders verkleind)
      for (let i = 0; i < a.length; i += 4) if (!buiten(i)) m = Math.max(m, Math.abs(a[i + 3] - b[i + 3]), Math.abs(a[i] * a[i + 3] - b[i] * b[i + 3]) / 255);
      n++; if (m > 6) anders++; if (m > ergst){ ergst = m; wie = set + f; }
    });
    return { n, anders, ergst: Math.round(ergst * 10) / 10, wie };
  }, uit);
  ok('elk beeld gelijk aan een vol doek, fakkel ' + (uit ? 'uit' : 'aan'), beeld.n > 300 && !beeld.anders, beeld);
  }
  const schaduw = await page.evaluate(() => {      // de bijgesneden schaduw gelijk aan die van een gewoon doek met hetzelfde beeld
    let n = 0, ergst = 0; const O = AMIR_SCHADUW.omgeving, oudMag = persBakMag; window.persBakMag = () => true;
    for (const set of ['rust', 'slag1', 'rol', 'neer', 'spuwvol']) va.data.sets[set].b.forEach((e, f) => { if (f % 3) return;
      const c = vaDoek(set, f), heel = document.createElement('canvas'); heel.width = c.width; heel.height = c.height; heel.getContext('2d').drawImage(c, 0, 0);
      heel.naturalWidth = c.width; heel.naturalHeight = c.height;
      for (const w of [[O.vaag, O.dik], []]){
        const a = amirSilhouet(c, '#123456', ...w), b = amirSilhouet(heel, '#123456', ...w), t = document.createElement('canvas'); t.width = b.width; t.height = b.height;
        const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(a, a.sx, a.sy); const p = g.getImageData(0, 0, t.width, t.height).data;
        g.clearRect(0, 0, t.width, t.height); g.drawImage(b, 0, 0); const q = g.getImageData(0, 0, t.width, t.height).data;
        for (let i = 3; i < p.length; i += 4) ergst = Math.max(ergst, Math.abs(p[i] - q[i])); n++;
      } });
    window.persBakMag = oudMag; return { n, ergst };
  });
  ok('schaduw gelijk', schaduw.n > 40 && schaduw.ergst <= 3, schaduw);
  await page.evaluate(() => {
    godMode = true; invuln = 1e9; const oud = loop; window.__max = 0;
    window.loop = n => { const t = performance.now(); oud(n); try { ctx.getImageData(0, 0, 1, 1); } catch (e) {} __max = Math.max(__max, performance.now() - t); };
  });
  const tijd = [];
  for (const pauze of [1500, 300, 12000]){
    await page.waitForTimeout(pauze); await page.evaluate(() => { vsLading = vsPunMax(); __max = 0; });
    await page.keyboard.down('f'); await page.waitForTimeout(1300); await page.keyboard.up('f'); await page.waitForTimeout(250);
    const straal = await page.evaluate(() => vfStralen.length), een = await page.evaluate(() => { const m = __max; __max = 0; return m; });
    if (shots && !tijd.length){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, 'blast' + (CB ? '_cb' : '') + '.png') }); await page.evaluate(() => { __max = 0; }); }
    await page.waitForTimeout(700); tijd.push({ ms: Math.round(Math.max(een, await page.evaluate(() => __max))), straal });
  }
  ok('traagste beeld bij de Blast: eerste, tweede, na 12 s', tijd.every(t => t.straal && t.ms < 130), tijd);
  // de vlam op de fakkel vooraf klaar (VL.bak): in elke stand gelijk aan de opgebouwde vlam, en met een grens aan wat hij bewaart
  const vlam = await page.evaluate(() => {
    const mk = () => { const c = document.createElement('canvas'); c.width = c.height = 300; return c.getContext('2d'); }, A = mk(), B = mk(); let n = 0, ergst = 0, wie = '';
    const doe = (g, aan, q, N, kl) => { VL.bak.aan = aan; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#8a7355'; g.fillRect(0, 0, 300, 300); g.setTransform(-1.3, 0, 0, 1.3, 150, 150); vlVlamTeken(0, 0, q, N, g, kl); return g.getImageData(0, 0, 300, 300).data; };
    for (const wit of [false, true]) for (const set of ['rust', 'slag1']) for (const hk of [-2.3, -1.37, -0.63, -0.03, 0.21, 0.96, 1.8]) for (const lang of [0.85, 1.05, 1.33, 1.55]) for (const [q, kl] of [[0.55, 0], [0.9, 0.41]]){
      const N = { set, hk, lang, wit }, a = doe(A, false, q, N, kl), b = doe(B, true, q, N, kl); let som = 0, m = 0;
      for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - 138) + Math.abs(a[i + 1] - 115) + Math.abs(a[i + 2] - 85) > 12){ m++; som += (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2])) / 3; }
      n++; const v = m ? som / m : 99; if (v > ergst){ ergst = v; wie = [set, hk, lang, q, wit].join(); }
    }
    VL.bak.aan = true; for (let i = 0; i < 1300; i++) vlVlamTeken(0, 0, 0.6, { set: 'rust', hk: -2.4 + i * 0.0037, lang: 1.05 }, B, i / 24);
    let mb = 0; for (const D of va.vlam.values()) mb += D.c.width * D.c.height * 4 / 1048576;
    return { standen: n, ergst: +ergst.toFixed(1), wie, bewaard: va.vlam.size, mb: Math.round(mb) };
  });
  ok('de vlam vooraf klaar is gelijk aan de opgebouwde', vlam.standen > 200 && vlam.ergst < 6 && vlam.bewaard <= 900 && vlam.mb < 60, vlam);
  // na een herstart van de videokaart (vaHerbak) mag er geen leeg bewaard beeld blijven staan
  const herstart = await page.evaluate(() => {
    for (const D of va.vlam.values()) D.c.getContext('2d').clearRect(-9999, -9999, 19998, 19998);
    vaHerbak(); const g = document.createElement('canvas').getContext('2d'); g.setTransform(1, 0, 0, 1, 150, 130); vlVlamTeken(0, 0, 0.6, { set: 'rust', hk: 0, lang: 1.05 }, g, 0);
    let vol = 0; const d = g.getImageData(0, 0, 300, 150).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) vol++;
    return { bewaard: va.vlam.size, vol };
  });
  ok('na een herstart van de videokaart is de vlam er weer', herstart.vol > 200, herstart);
  ok('geen fouten', !fouten.size, [...fouten].slice(0, 5));
  await browser.close(); srv.close(); process.exit(mis ? 1 : 0);
});
