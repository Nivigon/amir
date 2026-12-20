// Mockup van het winkelscherm van Bibi Shani (haar riem, design/shani/riem.png) in Co-op op de straat van Ishmul,
// zoals de mantel van Kivuli: plaat met zes labeltjes, uitlegplaquette en Buy/Close/Done (dezelfde km-klassen).
// node tools/shani_riem_mockup.js uit.png   (DX=620: hoe ver Shani rechts van Amir staat)
// De items komen uit items/shani/ (branch claude/shani-items); naam, tekst en prijzen zijn voorbeelden, nog niet besloten.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, {'Content-Type': {'.html':'text/html','.js':'text/javascript','.png':'image/png','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.css':'text/css'}[path.extname(f)]||'application/octet-stream'}); r.end(d); }); })
.listen(0, async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('fout:', e.message));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await p.waitForTimeout(1500);
  await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(1500);
  await p.evaluate(() => { pvp.inst.coop.goud0 = 140; mpStart(); });
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 });
  await p.waitForTimeout(3000);
  await p.evaluate((DX) => {
    facing = 1; bandieten.length = 0;
    const sh = new Image(); sh.src = 'karakters/shani/idle/idle_00.png';
    const orig = wachtTeken;
    window.wachtTeken = function(groundY, scale, cx){
      orig(groundY, scale, cx);
      if (!sh.complete) return;
      const A = CHAR_H * scale, k = A * 1.3 / 391, qx = world + DX;
      const nx = cx + DX, vloer = terrainH(qx), voet = groundY - vloer * scale + 0.02 * A;
      zonEllips(nx, voet, 0.22 * A, 0.026 * A, 1, 1.3 * A, qx, vloer);
      ctx.drawImage(sh, -168 * k + nx, voet - 401 * k, 299 * k, 420 * k);
    };
  }, +(process.env.DX || 620));
  await p.waitForTimeout(1500);
  await p.evaluate(() => {
    pvp.banner=''; for (const s of ['#hint', '#pvpbanner', '#pvpscore', '#hudrij', '#actiebalk', '#pausebtn']) document.querySelectorAll(s).forEach(e => e.style.display = 'none');
    const css = document.createElement('style'); css.textContent = `
      #shm{position:fixed;left:20px;top:2vh;width:430px;z-index:99999;display:flex;flex-direction:column;align-items:center;gap:6px;font-family:'Bree Serif',Georgia,serif}
      #shm .km-plak{aspect-ratio:1/1}
      #shm .km-haak{width:16%;height:21%} #shm .km-pr{font-size:3.6cqw;bottom:-2%}
      #shm .mand{position:absolute;left:76%;top:52%;transform:translate(-50%,-50%);font:bold 34px/1 Georgia,serif;color:#ffd56a;text-shadow:0 0 6px #000,0 2px 0 #1c1008}
      #shmzeg{position:fixed;left:930px;top:330px;z-index:99999;max-width:240px;padding:8px 12px;font:15px/1.3 Georgia,serif;color:#f3dfb4;background:rgba(28,16,8,.86);border-radius:4px;border:2px solid #5a3a1c}
      #shmgoud{position:fixed;z-index:99999;left:50%;top:14px;transform:translateX(-50%);display:flex;align-items:center;gap:8px;font:28px 'Bree Serif',Georgia,serif;color:#f6d77a;text-shadow:0 2px 0 #1c1008,0 0 6px rgba(0,0,0,.6)}
      #shmgoud i{width:30px;height:30px;background:url(design/winkel_ui/munt.png) center/contain no-repeat}`;
    document.head.append(css);
    // haakjes: plek op de plaat (680 x 680): kolommen 254/328/401, rijen 322/482
    const X = [38.7, 49.1, 59.6], Y = [50.5, 73.5];
    const items = [['kalebas_beter', 15], ['kalebas_veel_beter', 30, true], null, ['tegengif_kantine_schorpioen', 8], null, ['tegengif_kantine_blauwe_slang', 8]];
    let haken = '';
    items.forEach((it, i) => { if (!it) return;
      const x = X[i % 3], y = Y[i / 3 | 0];
      haken += `<button class="km-haak${it[2] ? ' aan' : ''}" style="left:${x}%;top:${y}%"><img src="${it[0].startsWith('kalebas') ? 'items/shani/' : 'items/shani/voorbeelden/'}${it[0]}.png"><span class="km-pr">${it[1]}</span></button>`; });
    const w = document.createElement('div'); w.id = 'shm';
    w.innerHTML = `<div class="km-plak"><img class="km-bg" src="design/shani/riem.png">${haken}<span class="mand">!</span></div>
      <div class="km-uitleg"><img id="kmgroot" src="items/shani/kalebas_veel_beter.png" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);width:5.4em;height:calc(100% - 10px);object-fit:contain"><b id="kmnaam">Red Gourd</b><p id="kmuitleg">Three lives back. Drink it between rounds, not in a fight.</p></div>
      <div class="km-knoppen"><button class="wkk-knop km-koop">Buy</button><button class="wkk-knop">Close</button><button class="wkk-knop">Done</button></div>`;
    document.body.append(w);
    const g = document.createElement('div'); g.id = 'shmgoud'; g.innerHTML = '<i></i>140'; document.body.append(g);
    const z = document.createElement('div'); z.id = 'shmzeg'; z.textContent = 'Dawa for every bite. Choose.'; document.body.append(z);
  });
  await p.waitForTimeout(1500);
  // tekstwolk boven Shani: haar schermplek uit het spel
  await p.screenshot({ path: process.argv[2] || 'shani_mock.png' });
  await b.close(); srv.close();
});
