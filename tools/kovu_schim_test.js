// De gloed van een wakkere Kovu volgt de houding van de geraakte vijand, ook tijdens de witte flits (de schim, 31-12-2026).
// Alle vijanden flitsen op een gedeeld doek (flashCv, doekVorm): werd de gloed op dat doek bewaard, dan kwam een oude houding
// terug. De test tekent in Test 104 een zwarte bandiet in twee houdingen achter elkaar, met en zonder flits, en kijkt of de
// gloed eromheen gelijk is; via Canvas 2D en via WebGL (gedwongen), voor de groene gloed en de rode rand van een prooi.
// Ook: een doek zonder vast plaatje (werkDoek) krijgt geen gloed.
// node tools/kovu_schim_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null;
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  let fout = 0; const fouten = new Set();
  page.on('pageerror', e => fouten.add(e.message));
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_104 !== 'undefined');
  await page.waitForTimeout(1500);
  await page.evaluate(() => { duoKeuze.kovuNaast = 'hout'; duoKeuzeDoor = true; kovuUitlegGezien = true;
    const lv = JSON.parse(JSON.stringify(TEST_104)); lv.bandietGolf = null; lv.tips = []; setLevel(0, [lv]); beginPlay('medium'); });
  await page.waitForFunction(() => running && stokAan() && !laadWacht, null, { timeout: 120000 });
  await page.evaluate(() => { paused = true; });
  for (const weg of ['Canvas 2D', 'WebGL']) for (const kleur of ['groen', 'rood']){
    if (weg === 'WebGL' && kleur === 'rood') continue;   // de rode rand gaat altijd via Canvas 2D
    const u = await page.evaluate(async ([weg, kleur]) => {
      const laad = n => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = 'enemies/bandiet_as/' + n + '.png'; });
      const A = await laad('slag/slag_13'), B = await laad('flinch/flinch_00');
      GLL.kovu = weg === 'WebGL'; GLL.dwing = true;
      const w = 320, h = w * A.height / A.width, W = 480, H = 480, bw0 = cv.width, bh0 = cv.height;
      if (weg === 'WebGL' && !glKovuAan()) return { gl: false };
      // tekent img in een leeg stuk van het spelcanvas en geeft alleen de gloed: het beeld met gloed min het beeld zonder
      const teken = async (img, flits, kaal) => {     // kaal: zonder gloed, dan blijft alleen de zachte buitenrand van het plaatje over
        const s = { x: 0, hp: 1, kovuG: kleur === 'groen' ? 1 : 0, kovuStand: 1, prooi: kleur === 'rood' ? { t: 3, leeft: 9, flits: 0 } : null };
        let d = null;
        for (let k = 0; k < 6; k++){                 // een paar beelden, zodat het budget en de beurt van WebGL rond zijn
          last += 0.016;
          ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.clearRect(0, 0, W, H);
          prooiGloedS = kaal ? null : s;
          try { ctx.drawImage(flits ? whiteCopy(img, 0.5) : img, 80, 80, w, h); } finally { prooiGloedS = null; }
          ctx.globalCompositeOperation = 'destination-out'; prooiDrawImage(img, 80, 80, w, h);
          d = ctx.getImageData(0, 0, W, H).data; ctx.restore();
        }
        const a = new Uint8Array(W * H); let n = 0; for (let i = 0; i < a.length; i++){ a[i] = d[i * 4 + 3] > 40 ? 1 : 0; n += a[i]; }
        return { a, n };
      };
      const verschil = (p, q) => { let n = 0; for (let i = 0; i < p.a.length; i++) if (p.a[i] !== q.a[i]) n++; return n / Math.max(1, p.n); };
      const a = await teken(A, false), b = await teken(B, false), fa = await teken(A, true), fb = await teken(B, true), fa2 = await teken(A, true);
      const wd = werkDoek('schimTest', A.width, A.height); wd.getContext('2d').drawImage(A, 0, 0);
      const los = await teken(wd, false), kaal = await teken(wd, false, true);
      return { gl: true, n: a.n, houdingen: verschil(a, b), flitsA: verschil(a, fa), flitsB: verschil(b, fb), weerA: verschil(a, fa2), los: los.n, kaal: kaal.n };
    }, [weg, kleur]);
    const N = weg + ', ' + kleur + ': ';
    ok(N + 'er is een gloed, en de twee houdingen verschillen', u.gl && u.n > 500 && u.houdingen > 0.3, u);
    ok(N + 'tijdens de flits dezelfde gloed als zonder', u.flitsA < 0.05 && u.flitsB < 0.05 && u.weerA < 0.05);
    ok(N + 'een gedeeld doek zonder vast plaatje krijgt geen gloed', u.los === u.kaal);
  }
  // in het spel zelf: drie bandieten om hem heen, in verschillende houdingen achter elkaar geraakt
  await page.evaluate(() => { paused = false; godMode = true; GLL.kovu = true;
    for (const dx of [-160, 170, -260]){ const b = makeBandiet(playerX() + dx, dx < 0 ? 1 : -1, false, false, false, false, false, null, 'as'); b.base = 0; b.hp = 500; bandieten.push(b); } });
  await page.waitForTimeout(1200);
  const w = await page.evaluate(() => ({ wakker: kovuWakker, n: bandieten.length }));
  ok('Kovu is wakker met drie bandieten', w.wakker, w);
  for (let i = 0; i < 6; i++){
    await page.evaluate(i => { const b = bandieten[i % bandieten.length]; if (b) b.flash = 0.3; }, i);
    await page.waitForTimeout(60);
    if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, 'flits_' + i + '.png') }); }
    await page.waitForTimeout(350);
  }
  ok('geen fouten in de console', !fouten.size, [...fouten]);
  console.log(fout ? fout + ' fout' : 'Alles goed');
  await browser.close(); srv.close(); process.exit(fout ? 1 : 0);
});
