#!/usr/bin/env node
'use strict';
// Bakt de maskers voor de outfits van de stoktribe (VACHT, VACHT_BAK): per frame van Amir dat een stokspeler kan tonen een
// plaatje met dezelfde naam in karakters/amir_vacht/, rood de broek (0 tot 255), groen de vacht en blauw de huid (voor de
// huidtinten, HUID), zwart en ondoorzichtig.
// Het rekenwerk is precies dat van het spel: het script laadt de HTML in Chromium en roept broekMaskers aan (met een outfit
// met broek en vacht; de maskers hangen niet van de outfit af). Een masker is alleen de rechthoek om broek en vacht;
// lijst.json geeft per frame waar die zit: [x, y, breedte, hoogte, de breedte van het hele frame].
//
// De huid (huidMasker in het spel): het houten van een stok heeft de kleur van de huid. Een frame uit een stokset wordt
// daarom naast hetzelfde frame uit de vier gewone stoksets gelegd (BASIS): het lijf is daar overal gelijk en de stok niet,
// dus alleen wat in alle vier gelijk is, en in dit frame gelijk aan de gewone stokken, kan huid zijn. Een frame zonder stok
// (beweging, idle, de lage zwaai) gebruikt alleen de kleurregel.
//
//   node tools/vacht_bak.js                 alle mappen (zie MAPPEN)
//   node tools/vacht_bak.js --alleen rol    alleen de frames waarvan het pad dit bevat (met komma's: een van deze; de
//                                           lijst blijft compleet)
//
// Aan het eind pakt tools/vacht_bak_pak.py de maskers in (een palet, exact); daarvoor zijn Python, numpy en Pillow nodig.
// Draai het opnieuw na nieuwe of andere frames in die mappen, of na een wijziging aan vachtMasker, broekMaskers, BROEK of
// VACHT (zaad, groei, eiland), en daarna tools/gen-offline-manifest.py.
const fs = require('fs');
const path = require('path');
const http = require('http');

function laadPlaywright(){
  const plekken = ['playwright', path.join(process.execPath, '../../lib/node_modules/playwright')];
  for (const p of plekken){ try { return require(p); } catch (e) { /* volgende */ } }
  console.error('vacht_bak: Playwright ontbreekt (npm i -g playwright)');
  process.exit(2);
}
const { chromium } = laadPlaywright();
const ROOT = path.dirname(__dirname);
const BRON = path.join(ROOT, 'karakters/amir');
const DOEL = path.join(ROOT, 'karakters/amir_vacht');
// wat een speler met de stokken kan tonen: zijn stokken (ook de stokken uit de winkel), de lage zwaai, de
// bewegingen (springen, rollen, bukken, sluipen, rennen, de trap) en de idle. De speeraanvallen en de skins niet.
// De stokskins (STOK.skins: de winkelstokken, Ardhi en Kovu) zijn de frames van stokken/ met een andere stok erin; hun
// vachtmasker komt van het gewone frame (zie basisVan), anders telt een witte botstok als vacht en kleurt hij mee.
const MAPPEN = ['stokken', 'stokken_goud', 'stokken_klauw', 'stokken_ardhi', 'stokken_kovu1', 'stokken_kovu_klauw',
  'stokken_kovu_goud', 'stokken_kovu_ardhi', 'aanval/lowsweep', 'beweging', 'idle'];
const BASIS = ['stokken', 'stokken_goud', 'stokken_klauw', 'stokken_ardhi'];   // hetzelfde lijf, een andere stok (de huid)
// dezelfde frame in de vier gewone stoksets, of [] (geen stokframe, of hij ontbreekt in een van de vier)
const huidBasisVan = rel => {
  const m = rel.match(/^stokken[^/]*\/(.+)$/);
  const b = m ? BASIS.map(x => x + '/' + m[1]) : [];
  return b.every(x => fs.existsSync(path.join(BRON, x))) ? b : [];
};
// het gewone frame onder een stokskin (stokken_klauw/blok/blok_00.png -> stokken/blok/blok_00.png), of null
const basisVan = rel => {
  const m = rel.match(/^stokken_[^/]+\/(.+)$/);
  return m && fs.existsSync(path.join(BRON, 'stokken', m[1])) ? 'stokken/' + m[1] : null;
};
const args = process.argv.slice(2);
const alleen = (() => { const i = args.indexOf('--alleen'); return i >= 0 ? args[i + 1].split(',') : null; })();
const mee = rel => !alleen || alleen.some(a => rel.includes(a));
const TEGELIJK = 4;   // zoveel pagina's bakken naast elkaar (de uitkomst hangt er niet van af)

function frames(){
  const uit = [];
  const loop = d => {
    for (const e of fs.readdirSync(path.join(BRON, d), { withFileTypes: true })){
      const r = d + '/' + e.name;
      if (e.isDirectory()){ if (e.name !== 'bron') loop(r); }
      else if (e.name.endsWith('.png')) uit.push(r);
    }
  };
  for (const m of MAPPEN) loop(m);
  return uit.sort();
}

function server(){
  return new Promise(ok => {
    const s = http.createServer((req, res) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT)){ res.writeHead(403); res.end(); return; }
      fs.readFile(p, (err, data) => {
        if (err){ res.writeHead(404); res.end(); return; }
        res.writeHead(200, { 'Content-Type': p.endsWith('.html') ? 'text/html' : p.endsWith('.png') ? 'image/png' : 'application/octet-stream' });
        res.end(data);
      });
    });
    s.listen(0, '127.0.0.1', () => ok(s));
  });
}

(async () => {
  const lijst = frames();
  const s = await server();
  const browser = await chromium.launch();
  const paginas = await Promise.all(Array.from({ length: TEGELIJK }, async () => {
    const page = await browser.newPage();
    page.on('pageerror', e => console.log('fout in de pagina: ' + e.message));
    await page.goto('http://127.0.0.1:' + s.address().port + '/amir-king-of-africa.html');
    await page.waitForFunction(() => typeof broekMaskers === 'function' && typeof vachtKl === 'function' && typeof huidMasker === 'function');
    // het opstartlevel kan een skin hebben (SKIN): dan zou src van een Amir-frame naar die skin gaan, en bakten we het verkeerde frame
    await page.evaluate(() => skinZet(null));
    return page;
  }));
  const oud = fs.existsSync(path.join(DOEL, 'lijst.json')) ? JSON.parse(fs.readFileSync(path.join(DOEL, 'lijst.json'), 'utf8')) : {};
  const nieuw = {};
  if (alleen) for (const r in oud) if (!mee(r)) nieuw[r] = oud[r];
  let n = 0, leeg = 0, bytes = 0;
  const geschreven = [];
  const rij = lijst.filter(mee);
  const werk = async page => { while (rij.length){
    const rel = rij.shift();
    const uitk = await page.evaluate(async ([src, basis, huidBasis]) => {
      const pix = async s => {
        const im = new Image(); im.src = s;
        await im.decode();
        const w = im.naturalWidth, h = im.naturalHeight;
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(im, 0, 0);
        return { c, g, w, h, p: g.getImageData(0, 0, w, h).data };
      };
      const { c, g, w, h, p } = await pix(src);
      const kl = vachtKl('firedancer');
      let { mk, vm } = broekMaskers(p, w, h, kl);
      // een stokskin: de vacht is die van het gewone frame, en alleen waar het lijf hetzelfde is (niet waar de andere stok ligt)
      if (basis){
        const B = await pix(basis);
        if (B.w === w && B.h === h){
          const bv = broekMaskers(B.p, w, h, kl).vm;
          vm = bv ? new Uint8Array(w * h) : null;
          if (bv) for (let j = 0, i = 0; j < w * h; j++, i += 4){
            if (bv[j] && Math.abs(p[i] - B.p[i]) <= 24 && Math.abs(p[i + 1] - B.p[i + 1]) <= 24 &&
              Math.abs(p[i + 2] - B.p[i + 2]) <= 24 && p[i + 3] >= 128) vm[j] = 1;
          }
        }
      }
      // de huid: alleen wat in de vier gewone stoksets gelijk is en in dit frame gelijk aan de gewone stokken (BASIS)
      let ref = null;
      if (huidBasis.length === 4){
        const B = [];
        for (const b of huidBasis){ const x = await pix(b); if (x.w !== w || x.h !== h){ B.length = 0; break; } B.push(x.p); }
        if (B.length === 4){
          ref = new Uint8Array(w * h);
          for (let j = 0, i = 0; j < w * h; j++, i += 4){
            let ok = 1;
            for (let k = 0; k < 4 && ok; k++){ const o = k ? B[k] : p, a = B[0];
              for (let ch = 0; ch < 4; ch++) if (Math.abs(o[i + ch] - a[i + ch]) > 8){ ok = 0; break; } }
            ref[j] = ok;
          }
        }
      }
      const hm = huidMasker(p, w, h, mk, vm, ref);
      const d = g.createImageData(w, h), q = d.data;
      let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let j = 0, i = 0; j < w * h; j++, i += 4){
        const r = Math.round(mk[j] * 255), gr = vm && vm[j] ? 255 : 0;
        const bl = hm && hm[j] ? 255 : 0;
        q[i] = r; q[i + 1] = gr; q[i + 2] = bl; q[i + 3] = 255;
        if (r || gr || bl){ const x = j % w, y = (j - x) / w; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      if (x1 < 0) return null;
      // alleen de rechthoek om broek, vacht en huid: kleiner, en het spel kleurt dan ook alleen dat stuk
      g.putImageData(d, 0, 0);
      const k = document.createElement('canvas'); k.width = x1 - x0 + 1; k.height = y1 - y0 + 1;
      k.getContext('2d').drawImage(c, x0, y0, k.width, k.height, 0, 0, k.width, k.height);
      return { url: k.toDataURL('image/png'), vak: [x0, y0, k.width, k.height, w] };
    }, ['karakters/amir/' + rel, basisVan(rel) && 'karakters/amir/' + basisVan(rel), huidBasisVan(rel).map(b => 'karakters/amir/' + b)]);
    const uit = path.join(DOEL, rel);
    if (!uitk){ leeg++; if (fs.existsSync(uit)) fs.unlinkSync(uit); continue; }
    const buf = Buffer.from(uitk.url.split(',')[1], 'base64');
    fs.mkdirSync(path.dirname(uit), { recursive: true });
    fs.writeFileSync(uit, buf);
    nieuw[rel] = uitk.vak; n++; geschreven.push(uit);
  } };
  await Promise.all(paginas.map(werk));
  fs.mkdirSync(DOEL, { recursive: true });
  const gesorteerd = {};
  for (const r of Object.keys(nieuw).sort()) gesorteerd[r] = nieuw[r];
  fs.writeFileSync(path.join(DOEL, 'lijst.json'), JSON.stringify(gesorteerd).replace(/\],"/g, '],\n"') + '\n');
  // kleiner inpakken: een palet in plaats van RGBA (exact, tools/vacht_bak_pak.py)
  if (geschreven.length) require('child_process').execFileSync('python3', [path.join(__dirname, 'vacht_bak_pak.py'), ...geschreven], { stdio: 'inherit' });
  bytes = geschreven.reduce((s, f) => s + fs.statSync(f).size, 0);
  console.log(n + ' maskers gebakken (' + Math.round(bytes / 1024) + ' kB), ' + leeg + ' frames zonder broek of vacht; lijst.json: ' + Object.keys(nieuw).length + ' frames');
  await browser.close();
  s.close();
})();
