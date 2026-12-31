// De brekende plank op de houten brug (BRUG_PLANK), in Test 69 (zonder tint), met de gewone en de kleine spriteset:
// Reinier slaat over de hele lengte van de brug, van twee kanten. Op de brug breekt er een plank binnen bereik van het blad,
// zonder aarde; bij de uiteinden en op de straat ligt de gewone hoop. Ook: de splinters landen en blijven liggen, het gat is
// na REI.hoop.blijf + vaag weg, en er gaat niets mis bij het tekenen.
// node tools/brug_plank_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null;
let mis = 0;
const meld = (ok, t) => { console.log((ok ? 'OK   ' : 'FOUT ') + t); if (!ok) mis++; };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => {
  if (e){ r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' }[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d);
})).listen(0, '127.0.0.1', async () => {
  const browser = await chromium.launch();
  await Promise.all(['groot', 'klein'].map(async set => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' }), page = await ctx.newPage(), fouten = new Set();
    await ctx.route(u => u.hostname !== '127.0.0.1', r => r.abort());
    page.on('pageerror', e => fouten.add(e.message));
    page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
    await page.addInitScript(b => localStorage.setItem(b[0], b[1]), ['amir.beeld', set]);
    await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
    await page.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_69 !== 'undefined');
    await page.waitForTimeout(1000);
    await page.evaluate(() => { setLevel(0, [TEST_69]); beginPlay('medium'); godMode = true; reiLaad(); });
    await page.waitForFunction(() => running && !laadWacht && REI_DATA && stadKlaar('brugPlank') && stadKlaar('galerij'), null, { timeout: 60000 });
    meld(await page.evaluate(() => stadImgs.brugPlank._bron) === (set === 'klein' ? 2 : 1), set + ': het vel komt uit de goede set');
    const r = await page.evaluate(() => {
      const A = CHAR_H * nowScale(), o = waterenLijst().find(o => o.brug), l = o.x - o.w / 2 - BRUG.oever * A, r = o.x + o.w / 2 + BRUG.oever * A, f = A / STAD.galerij.amir, uit = { n: 0, plank: 0, ver: 0, mis: [], rand: 0 };
      for (const face of [1, -1]) for (let wx = l - 60; wx <= r + 60; wx += 7){
        const s = makeReinier(0, -face); s.face = face; s.x = wx + face * REI.hoop.x * reiScale(); s.kluiten = [];
        reiInslagFx(s, wx); const q = brugPlankPlek(wx, nowScale()), h = s.hoop, midden = wx > l + 262 * f && wx < r - 275 * f; uit.n++;
        if (Math.abs(h.wx - wx) > 0.01) uit.mis.push('wx ' + wx);
        if (!!h.pl !== !!q) uit.mis.push('pl ' + wx);
        if (midden && !h.pl) uit.mis.push('midden ' + wx);
        if ((wx < l || wx > r) && h.pl) uit.mis.push('straat ' + wx);
        if (h.pl){ uit.plank++; if (q.ver > 75) uit.mis.push('ver ' + wx); if (s.kluiten.length || s.hangStof) uit.mis.push('aarde ' + wx); if (midden) uit.ver = Math.max(uit.ver, q.ver); else uit.rand++; }
        else if (s.kluiten.length !== 7) uit.mis.push('geen aarde ' + wx);
      }
      return uit;
    });
    meld(!r.mis.length && r.plank > 0, set + ': ' + r.n + ' slagen, ' + r.plank + ' keer een plank ' + r.mis.slice(0, 5).join(', '));
    meld(r.ver < 75, set + ': het gat ligt hooguit ' + r.ver.toFixed(0) + ' bronpx naast het blad');
    meld(await page.evaluate(() => { for (let i = 0; i < 400; i++){ const p = { h: 4, vx: 100, vh: 260 + i, rot: i % 6, vr: 9 };
      let v = brugPlankSplinter(p, 0); for (let u = 0; u < 4; u += 1 / 60){ const d = brugPlankSplinter(p, u); if (!(d.h > -0.01) || Math.abs(d.x - v.x) > 3 || Math.abs(d.h - v.h) > 15) return false; v = d; } if (!v.lig || v.h > 0.01) return false; } return true; }), set + ': elke splinter vliegt zonder sprong en blijft liggen');
    // een echte kap op de brug, van begin tot eind
    const slag = async face => {
      await page.evaluate(face => { const o = waterenLijst().find(o => o.brug); for (const q of [snakes, scorps, reinieren]) q.length = 0;
        const s = makeReinier(o.x - face * 260, -face); s.face = face; reinieren.push(s); world = o.x + face * 330; ph = 0; reiStart(s, 'kap'); s.face = face; window.__r = s; window.__g = 0; clearInterval(window.__k); window.__k = setInterval(() => { if (s.hoop && s.st !== 'aanval') s.vrij = true; }, 5);   // na deze kap geen tweede
       
        if (!window.__t){ window.__t = brugPlankVoor; brugPlankVoor = function(...a){ window.__g++; return window.__t.apply(this, a); }; } }, face);
      const ok = await page.waitForFunction(() => __r.hoop, null, { timeout: 8000, polling: 'raf' }).then(() => true, () => false);
      meld(ok && await page.evaluate(() => __r.hoop.pl === 1), set + ', face ' + face + ': zijn kap breekt de plank');
      for (const t of [0.1, 0.6, 1.6]){ await page.waitForFunction(t => !__r.hoop || __r.hoop.t >= t, t, { timeout: 8000, polling: 'raf' });
        if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, `plank_${set}_${face}_${t}.png`) }); } }
      // een van de twee is genoeg: hapert de testmachine, dan slaat Reinier een beeld van zijn reeks over, met de vlag erop
      const d = await page.evaluate(() => ({ getekend: __g, hoop: __r.hoop, kluiten: (__r.kluiten || []).length, st: __r.st }));
      meld(d.getekend > 5 && d.hoop && (d.hoop.r > 0 || d.hoop.l > 0) && !d.kluiten, set + ', face ' + face + ': getekend, de rukken komen door, geen aarde ' + JSON.stringify(d));
    };
    await slag(-1); await slag(1);
    meld(await page.waitForFunction(() => !__r.hoop || !__r.hoop.pl, null, { timeout: 12000 }).then(() => true, () => false), set + ': daarna is het gat weg');
    meld(!fouten.size, set + ': geen fouten ' + [...fouten].join(' | '));
    await ctx.close();
  }));
  await browser.close(); srv.close();
  console.log(mis ? mis + ' fout' : 'alles goed'); process.exit(mis ? 1 : 0);
});
