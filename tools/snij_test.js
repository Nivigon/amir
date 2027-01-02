// Tekent het spel een gesneden sprite (SNIJ, snij/) net als het volle plaatje? Steekproef uit snij/maten.js: elk beeld op willekeurige
// maten, gespiegeld, gedraaid, met een uitsnede, als masker en als patroon, naast het volle plaatje (een <img>, die snijdt SNIJ niet).
//   node tools/snij_test.js [--n 400] [--deel mkuki_spel] [--zaad 1]
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const N = +arg('n', 400), DEEL = arg('deel', ''), ZAAD = +arg('zaad', 1);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png' };
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const van = html.indexOf('const SNIJ = {'), tot = html.indexOf('})();\n', van) + 6;
const pagina = '<!doctype html><script src="snij/maten.js"></script><script>' + html.slice(van, tot) + '</script>';
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end(pagina); }
  fs.readFile(path.join(ROOT, u), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(u)] || 'text/plain' }); r.end(e ? '' : d); }); });
srv.listen(0, async () => {
  const b = await chromium.launch({ args: ['--no-proxy-server'] }), p = await b.newPage(); let mis = 0;
  p.on('pageerror', e => { console.log('FOUT ' + e.message); mis++; });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/');
  const uit = await p.evaluate(async ({ N, DEEL, ZAAD }) => {
    let z = ZAAD * 7919; const R = () => (z = (z * 1103515245 + 12345) % 2147483648) / 2147483648;
    const alle = Object.entries(SNIJ_MATEN).flatMap(([d, t]) => t.split('\n').map(r => d + r.split('|')[0] + '.png')).filter(x => x.includes(DEEL));
    const A = document.createElement('canvas'), B = document.createElement('canvas'); A.width = B.width = 420; A.height = B.height = 360;
    const ga = A.getContext('2d', { willReadFrequently: true }), gb = B.getContext('2d', { willReadFrequently: true });
    const laad = (im, s) => new Promise((ok, nee) => { im.onload = ok; im.onerror = () => nee(new Error('laadt niet: ' + s)); im.src = s; });
    const S = {}, erg = [];
    for (let i = 0; i < N; i++){
      const pad = alle[Math.floor(R() * alle.length)], s = new Image(), v = document.createElement('img');
      await Promise.all([laad(s, pad), laad(v, pad)]);
      if (!s._snij) throw new Error('niet gesneden: ' + pad);
      const W = v.naturalWidth, H = v.naturalHeight;
      // de maatstaf: het volle plaatje op een canvas dat een veelvoud van 16 is. Een oneven maat rekt de browser zelf een fractie op
      // als hij verkleint (tot een halve pixel); de snede heeft dat niet, en daar gaat deze test niet over
      const vw = Math.ceil(W / 16) * 16, vh = Math.ceil(H / 16) * 16, c0 = document.createElement('canvas'); c0.width = vw; c0.height = vh; c0.getContext('2d').drawImage(v, 0, 0);
      const ref = document.createElement('img'); await laad(ref, c0.toDataURL());
      if (s.naturalWidth !== W || s.naturalHeight !== H || s.width !== W || s.src !== v.src || s.currentSrc !== v.currentSrc) throw new Error('andere maat of adres: ' + pad);
      let k = 0.15 + R() * 1.1; for (const g of [0.25, 0.5]) if (Math.abs(k / g - 1) < 0.06) k = g * 1.07;   // vlak bij een helft of kwart kiest de browser soms net een andere verkleining
      const ku = 0.55 + R() * 0.7,   // een uitsnede onder de helft verkleint de browser vanaf de rand van die uitsnede: daar zegt een verschil niets
        x = R() * 60 - 30 - W * k * 0.3 + 120, y = R() * 60 - 30 - H * k * 0.3 + 120, rot = R() < 0.5 ? 0 : R() * 6, fl = R() < 0.5 ? -1 : 1;
      const u = [Math.floor(R() * W * 0.5), Math.floor(R() * H * 0.5)], uw = Math.ceil((W - u[0]) * (0.3 + R() * 0.7)), uh = Math.ceil((H - u[1]) * (0.3 + R() * 0.7));
      const wijzen = {
        heel: (g, im) => { g.translate(210, 180); g.scale(fl, 1); g.drawImage(im, Math.round(-W / 2), Math.round(-H / 2)); },
        maat: (g, im) => { g.translate(210, 180); g.scale(fl, 1); g.rotate(rot); g.translate(-210, -180); g.drawImage(im, x, y, (im === s ? W : vw) * k, (im === s ? H : vh) * k); },
        uitsnede: (g, im) => { g.drawImage(im, u[0], u[1], uw, uh, 20, 20, uw * ku, uh * ku); },
        masker: (g, im) => { g.fillStyle = '#c41'; g.fillRect(0, 0, 420, 360); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 10, 10, (im === s ? W : vw) * k, (im === s ? H : vh) * k); },
        patroon: (g, im) => { g.fillStyle = g.createPattern(im, 'repeat'); g.fillRect(0, 0, 420, 360); } };
      for (const w in wijzen){
        const teken = (g, im) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 420, 360); wijzen[w](g, im); g.restore(); return g.getImageData(0, 0, 420, 360).data; };
        const a = teken(ga, s).slice(), o = S[w] = S[w] || { n: 0, gelijk: 0, max: 0, px: 0 };
        const meet = q => { let m = 0, c = 0, ink = 1; for (let j = 0; j < a.length; j += 4){ const al = a[j + 3], bl = q[j + 3]; if (!al && !bl) continue; ink++; let d = Math.abs(al - bl); for (let t = 0; t < 3; t++) d = Math.max(d, Math.abs(a[j + t] * al - q[j + t] * bl) / 255); if (d > m) m = d; if (d > 6) c++; } return [c / ink, m, c]; };
        const een = meet(teken(gb, v)), twee = w === 'maat' || w === 'masker' ? meet(teken(gb, ref)) : een, [deel, m, c] = een[0] <= twee[0] ? een : twee;   // gelijk aan het volle plaatje, of aan de maatstaf
        o.n++; if (m <= 1) o.gelijk++; if (m > o.max) o.max = m; o.px += c; if (deel > 0.03) erg.push([+(100 * deel).toFixed(1) + '%', Math.round(m), w, pad, +k.toFixed(2), +rot.toFixed(1)]);
      }
    }
    erg.sort((a, b) => parseFloat(b[0]) - parseFloat(a[0])); return { S, erg: erg.slice(0, 12), aantal: erg.length, terug: SNIJ.terug };
  }, { N, DEEL, ZAAD });
  for (const w in uit.S){ const o = uit.S[w]; console.log(w.padEnd(9), o.n + ' keer, gelijk ' + o.gelijk + ', grootste verschil ' + o.max.toFixed(1) + ' van 255, pixels boven 6: ' + o.px); }
  console.log('meer dan 3% van de pixels anders: ' + uit.aantal + ' (hooguit ' + N / 50 + ': op een grens kiest de browser soms een andere verkleining)');
  for (const e of uit.erg) console.log('  verschil', JSON.stringify(e));
  // de terugval: bestand weg, en een bestand met een andere maat
  const t = await p.evaluate(async () => {
    const d = Object.keys(SNIJ_MATEN)[0], r = SNIJ_MATEN[d].split('\n'), n = i => d + r[i].split('|')[0] + '.png', uit = [];
    for (const [i, stuk] of [[0, 'weg'], [1, 'maat']]){
      snijZoek(n(i)); const e = SNIJ.map.get(d).get(r[i].split('|')[0]); if (stuk === 'weg') e.pad = 'snij/bestaat_niet.png'; else e.m = [0, 0, 7, 7, e.m[4], e.m[5]];
      const im = new Image(); let f = 0, l = 0; im.addEventListener('load', () => l++); im.onerror = () => f++; im.src = n(i);
      await new Promise(k => setTimeout(k, 700)); uit.push(stuk + ': ' + (!im._snij && im.naturalWidth > 0 && f === 0 && l === 1 ? 'goed' : 'MIS ' + [im._snij, im.naturalWidth, f, l]));
    } return uit; });
  console.log('terugval', t.join(', ')); if (t.some(x => x.includes('MIS')) || uit.aantal > N / 50) mis++;
  await b.close(); srv.close(); console.log(mis ? 'MIS' : 'goed'); process.exit(mis ? 1 : 0);
});
