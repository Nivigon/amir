// Meet wat het omkleuren en de filters kosten. Per level twee keer dezelfde loop naar links (godMode, vaste tijd):
// een keer gewoon en een keer met ctx.filter op het hoofddoek uitgezet (de setter doet dan niets). Het verschil is
// de bovengrens van wat vooraf bakken van die filters oplevert. Daarnaast per level: hoe vaak per beeld een filter
// op het hoofddoek gezet wordt (per soort, getallen weggelaten), en de laadtijd plus de tijd in de bakfuncties.
// Let op: headless Chromium tekent in software, dus de absolute getallen zijn hoger dan op een laptop met GPU;
// het gaat om de verhouding.
// node tools/filter_meet.js [--duur 6] [--breed 1280 --hoog 720] ["Stad 6" "The Raid" ...]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const DUUR = +arg('--duur', 6), BREED = +arg('--breed', 1280), HOOG = +arg('--hoog', 720);
const namen = argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--')));
const LEVELS = namen.length ? namen : ['ishmul', 'raid', 'Stad 6', 'Test 103', 'Test 106', 'Test 95'];
const BAK = ['tintBak', 'raidKleur', 'putTint', 'fosforMaak', 'mentorKleur', 'stijlproefBak', 'stadBak', 'volkBeeld',
  'mkZonen', 'savOpLaad', 'holstamBak', 'vaanMaskMaak', 'speerVerf', 'tintStap'];

const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const url = 'http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html';
  for (const naam of LEVELS){
    const rij = {};
    for (const uit of [false, true]){
      const page = await browser.newPage({ viewport: { width: BREED, height: HOOG } });
      const fouten = new Set();
      page.on('pageerror', e => fouten.add('fout: ' + e.message));
      await page.goto(url);
      await page.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_LEVELS !== 'undefined');
      await page.waitForTimeout(1500);
      const gevonden = await page.evaluate(([naam, uit, BAK]) => {
        // bakfuncties omwikkelen (globale function-declaraties: de aanroep loopt via window)
        window.__bak = {};
        for (const b of BAK) if (typeof window[b] === 'function'){
          const oud = window[b];
          window[b] = function(){ const t0 = performance.now(); try { return oud.apply(this, arguments); }
            finally { const B = window.__bak[b] || (window.__bak[b] = { n: 0, ms: 0 }); B.n++; B.ms += performance.now() - t0; } };
        }
        // filters op het hoofddoek tellen, en eventueel uitzetten
        const desc = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'filter');
        window.__f = { per: {}, n: 0, aan: false };
        Object.defineProperty(ctx, 'filter', { configurable: true,
          get(){ return desc.get.call(this); },
          set(v){ const F = window.__f; if (F.aan && v !== 'none'){ const k = String(v).replace(/[-\d.]+/g, '#'); F.per[k] = (F.per[k] || 0) + 1; F.n++; }
            if (!uit || v === 'none') desc.set.call(this, v); } });
        let lijst = null, i = 0;
        const reeksen = [KLEI_LEVELS, TEST_LEVELS, STOK_LEVELS, RW_LEVELS, TUT_LEVELS, BAB_LEVELS, MUR_LEVELS, REI_LEVELS, STAD_LEVELS, COOPEP_LEVELS];
        if (/ishmul/i.test(naam)) lijst = [MP_ISHMUL_LEVEL];
        else if (/raid/i.test(naam)) lijst = [MP_RAID_LEVEL];
        else for (const l of reeksen) l.forEach((d, j) => { if (!lijst && d.name.toLowerCase().includes(naam.toLowerCase())){ lijst = l; i = j; } });
        if (!lijst) return null;
        if (typeof duoKeuze !== 'undefined') duoKeuzeDoor = true;
        window.__laad0 = performance.now();
        setLevel(i, lijst); beginPlay('medium');
        return level.name;
      }, [naam, uit, BAK]);
      if (!gevonden){ console.log('geen level: ' + naam); await page.close(); break; }
      await page.waitForFunction(() => running && !laadWacht, null, { timeout: 120000 }).catch(() => {});
      const laad = await page.evaluate(() => performance.now() - window.__laad0);
      await page.waitForTimeout(800);
      await page.evaluate(() => {
        godMode = true;
        const oud = loop;
        window.__m = { n: 0, som: 0, aan: true, tijden: [] };
        window.__f.aan = true;
        window.loop = function(now){
          const M = window.__m, t0 = performance.now();
          oud(now);
          try { ctx.getImageData(0, 0, 1, 1); } catch (e) {}
          const d = performance.now() - t0; M.som += d; M.n++; M.tijden.push(d);
        };
        keys['ArrowLeft'] = true;
      });
      await page.waitForTimeout(DUUR * 1000);
      const r = await page.evaluate(() => { const M = window.__m, t = M.tijden.slice().sort((a, b) => a - b);
        return { gem: M.som / Math.max(1, M.n), p95: t[Math.floor(t.length * 0.95)] || 0, n: M.n,
                 fPer: window.__f.n / Math.max(1, M.n), soorten: window.__f.per, bak: window.__bak, naam: level.name }; });
      r.laad = laad; r.fouten = [...fouten];
      rij[uit ? 'uit' : 'aan'] = r;
      await page.close();
    }
    if (!rij.aan) continue;
    const A = rij.aan, U = rij.uit;
    console.log('\n== ' + A.naam);
    console.log('  laden ' + (A.laad / 1000).toFixed(1) + ' s');
    console.log('  per beeld: met filters ' + A.gem.toFixed(1) + ' ms (p95 ' + A.p95.toFixed(1) + '), zonder ' + U.gem.toFixed(1) +
                ' ms (p95 ' + U.p95.toFixed(1) + '), winst ' + (100 * (A.gem - U.gem) / A.gem).toFixed(0) + '%');
    console.log('  filters per beeld: ' + A.fPer.toFixed(1));
    Object.entries(A.soorten).sort((a, b) => b[1] - a[1]).slice(0, 8)
      .forEach(([k, n]) => console.log('    ' + (n / A.n).toFixed(1).padStart(5) + 'x  ' + k));
    const bak = Object.entries(A.bak).filter(([, B]) => B.ms > 1).sort((a, b) => b[1].ms - a[1].ms);
    if (bak.length) console.log('  bakken: ' + bak.map(([k, B]) => k + ' ' + B.ms.toFixed(0) + ' ms (' + B.n + 'x)').join(', '));
    if (A.fouten.length) console.log('  fouten: ' + A.fouten.slice(0, 3).join(' | '));
  }
  await browser.close(); srv.close();
});
