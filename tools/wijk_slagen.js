// De bewegende voorbeelden op het laadscherm van een straat (WIJK_*.nieuw.slagen, notities/achterbuurten.md): speelt de slagen van de
// zweepman af met zijn eigen code en sprites uit het spel (updateZweepman, zwmTeken, het touw) en legt de beelden naast elkaar in een
// strook: design/wijk/slag_2_laag.webp en slag_2_hoog.webp. Meldt de duur per beeld, voor in de code.
//   node tools/wijk_slagen.js     (daarna tools/gen-offline-manifest.py)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
// uit: het vak in idle-px (van achter hem tot in de zweep), px: de breedte van een beeld; van: het beeld van de tell waar de lus begint
const VAK = { l: -210, r: 490, boven: 555, onder: 22, px: 440 }, SLAG = { laag: 12, hoog: 13 };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof zwmLaad === 'function', null, { timeout: 120000 });
  await p.evaluate(() => { wantSound = false; zwmLaad(); });
  await p.waitForFunction(() => zwmData && Object.keys(zwmBank.lagen).length && Object.values(zwmBank.lagen).every(im => imgReady(im)), null, { timeout: 120000 });
  for (const soort of ['laag', 'hoog']){
    const uit = await p.evaluate(([soort, van, V]) => {
      const gs = V.px / (V.r - V.l), hoog = Math.round((V.boven + V.onder) * gs), s = makeZweepman(0, 1), dt = 1 / 240, beelden = [], ms = [];
      Object.assign(s, { face: 1, state: 'slag', soort, frame: van, knalT: -1, touw: null, inzetT: 0, inzetP: null, cool: 9 });
      const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = cv.width; c.height = cv.height;
      const neem = duur => {
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, cv.width, cv.height);
        zwmTeken(s, -V.l * gs, V.boven * gs, gs, 1); ctx.restore();
        const d = document.createElement('canvas'); d.width = V.px; d.height = hoog; d.getContext('2d').drawImage(cv, 0, 0, V.px, hoog, 0, 0, V.px, hoog);
        beelden.push(d); ms.push(duur);
      };
      let t = 0, vorig = 0; neem(1000);                  // de tell: hier staat hij even stil, dit moet je herkennen
      while (s.state === 'slag' || s.state === 'herstel'){
        updateZweepman(s, dt, [], null); t += dt;
        const stap = s.state === 'herstel' ? 0.16 : s.frame >= ZWM_SLAG[soort].slagVan ? 0.045 : 0.09;
        if (t - vorig >= stap && (s.state === 'slag' || s.state === 'herstel')){ vorig = t; neem(Math.round(stap * 1000 * 1.7)); }   // rustiger dan in het spel
      }
      ms[ms.length - 1] = 800;                           // de zweep ligt: hier sla je toe
      const o = document.createElement('canvas'); o.width = V.px * beelden.length; o.height = hoog;
      beelden.forEach((d, i) => o.getContext('2d').drawImage(d, i * V.px, 0));
      return { url: o.toDataURL('image/png'), ms, b: o.width, h: hoog };
    }, [soort, SLAG[soort], VAK]);
    const png = path.join(require('os').tmpdir(), 'slag_' + soort + '.png'), doel = path.join(ROOT, 'design/wijk/slag_2_' + soort + '.webp');
    fs.writeFileSync(png, Buffer.from(uit.url.split(',')[1], 'base64'));
    execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2],quality=82,method=6)', png, doel]);
    console.log(soort + ': ' + uit.ms.length + ' beelden, ' + uit.b + ' x ' + uit.h + ', ' + Math.round(fs.statSync(doel).size / 1024) + ' kB\n  ms: ' + JSON.stringify(uit.ms));
  }
  await b.close(); srv.close(); process.exit(0);
});
