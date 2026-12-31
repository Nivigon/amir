// Jasusi in straat 8 (The Night Market, WIJK_7), per modus: easy sloopt hij een keer een ton, normal dat en een burger die de spion blijkt,
// nightmare duikt hij twee keer gewoon op. Altijd pas na ronde 1, en een burger houdt geen ronde tegen.
// node tools/jasusi_straat8_test.js [uitmap] [easy,normal,nightmare]   (standaard /tmp/straat8, alle drie)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/straat8', MODI = (process.argv[3] || 'easy,normal,nightmare').split(',');
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp',
               '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch();
  for (const m of MODI){
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    p.on('pageerror', e => { fouten++; console.log('FOUT pagina:', e.message); });
    await p.addInitScript(() => setInterval(() => { const b = document.getElementById('laadstart'); if (b && b.classList.contains('klaar') && !b.disabled) b.click(); }, 600));
    const tot = (f, ms) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
    const foto = n => p.screenshot({ path: UIT + '/' + m + '_' + n + '.jpg', type: 'jpeg', quality: 88 });
    try {
      await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
      await p.waitForFunction(() => typeof wijkSpeel === 'function'); await p.waitForTimeout(800);
      await p.evaluate(m => { wijkModusOpen = () => true; wijkModusZet(m); wijkSpeel(7); }, m); await p.waitForTimeout(300); await p.evaluate(() => document.getElementById('wijkga').click());
      await tot(() => !laadWacht && running && !dead && pvp && pvp.coop && pvp.coop.fase === 'ep', 90000);
      const S = await p.evaluate(() => { setInterval(() => { invuln = 1; lives = 3; }, 40); window.A = CHAR_H * nowScale();
        return level.spawns.filter(s => s.kind === 'jasusi').map(s => [s.bezig ? 'ton' + Math.round(tonnen[s.ton] ? tonnen[s.ton].x : 0) : s.vermom ? (s.spion ? 'spion' : 'burger') : 'op']).flat(); });
      const wil = { easy: 1, normal: 4, nightmare: 2 }[m]; meld(S.length === wil && (m === 'nightmare' || S.some(s => /^ton-5/.test(s) || /^ton-4/.test(s))), m + ': ' + S.join(', '));
      // ronde 1 staat nog: hij komt niet, ook niet met de ton in beeld
      await p.evaluate(() => { world = -2450; }); await tot(() => hinderVecht(), 25000); await p.waitForTimeout(500);
      meld(await p.evaluate(() => hinderVecht() && !jasusis.some(s => !s.vrede)), m + ': in ronde 1 is er geen spion');
      const leeg = () => p.evaluate(() => { for (const q of MPC_LIJSTEN) if (!q.los && q.k !== 'jasusis'){ const l = q.l(); for (const o of l.slice()) if (mpcLeeft(o)){ mpcKill(o); l.splice(l.indexOf(o), 1); } } });
      // een burger die mee naar de ronde slentert houdt hem niet tegen
      await p.evaluate(() => { const o = makeJasusi(world - 500, 1); o.vermom = 'man'; o.vrede = true; o.state = 'goed'; o.kl = 0; o.proefTest = true; jasusis.push(o); });
      for (let i = 0; i < 40 && !await p.evaluate(() => hinder.stand[0] === 'vrij'); i++){ await leeg(); await p.waitForTimeout(400); }
      meld(await p.evaluate(() => hinder.stand[0] === 'vrij' && jasusis.some(o => o.proefTest && jasLeeft(o))), m + ': ronde 1 gaat open met een burger erbij');
      await p.evaluate(() => { const i = jasusis.findIndex(o => o.proefTest); if (i >= 0) jasusis.splice(i, 1); });
      const loop = async (naar, stop, max) => { for (let i = 0; i < max; i++){ if (await p.evaluate(stop)) return true; await leeg(); await p.evaluate(n => { if (world > n) world -= 45; }, naar); await p.waitForTimeout(60); } return p.evaluate(stop); };
      if (m === 'nightmare'){
        for (let k = 0; k < 2; k++){
          meld(await loop(-5700, () => jasusis.some(s => jasLeeft(s) && !s.vermom), 300), m + ': hij duikt op, nummer ' + (k + 1)); await p.waitForTimeout(350); await foto('op' + (k + 1));
          const d = await p.evaluate(() => { const s = jasusis.find(jasLeeft); return s ? Math.abs(s.x - world) / A : 0; }); console.log('     afstand ' + d.toFixed(2) + ' Amir');
          meld(await tot(() => jasusis.some(s => s.state === 'steek' || s.set === 'steek' || Math.abs(s.x - world) < 1.2 * A), 9000), m + ': en valt aan'); await foto('aanval' + (k + 1));
          await p.evaluate(() => { for (const s of jasusis) if (jasLeeft(s)) hitJasusi(s); });
        }
      } else {
        if (m === 'normal'){
          meld(await loop(-5700, () => jasusis.some(s => s.vermom && !s.vrede && s.state === 'goed'), 200), m + ': de vermomde spion loopt als burger rond'); await foto('burgers');
          meld(await loop(-5700, () => jasusis.some(s => s.vermom && !s.vrede && s.state !== 'goed'), 200), m + ': hij onthult zich'); await p.waitForTimeout(350); await foto('onthuld');
          await p.waitForTimeout(1500); await p.evaluate(() => { for (const s of jasusis) if (jasLeeft(s) && s.state !== 'goed' && !s.tonDuur) hitJasusi(s); });
        }
        meld(await loop(-4650, () => jasusis.some(s => s.tonDuur && jasLeeft(s) && Math.abs(s.x - world) < 420), 200), m + ': hij staat bij de ton'); await p.waitForTimeout(1500); await foto('ton');
        const t = Date.now(); meld(await tot(() => { const s = tonnen.filter(t => !t.weg && t.x < -4000); return !s.length; }, 20000), m + ': niets doen, dan sloopt hij hem (' + Math.round((Date.now() - t) / 100) / 10 + ' s later)'); await foto('stuk');
        await p.waitForTimeout(500); await p.evaluate(() => { for (const s of jasusis) if (jasLeeft(s) && !s.vrede) hitJasusi(s); });
        if (m === 'normal') meld(await p.evaluate(() => jasusis.some(s => s.vrede) && jasusis.filter(s => s.vrede).every(s => s.state === 'goed')), m + ': de echte burgers blijven gewoon burger');
      }
      // ronde 2 en 3 gaan gewoon open
      for (const r of [1, 2]){
        await loop([0, -6150, -7650][r], () => false, 60); await tot(() => hinderVecht(), 25000);
        for (let i = 0; i < 40 && !await p.evaluate(r => hinder.stand[r] === 'vrij', r); i++){ await leeg(); await p.waitForTimeout(400); }
        meld(await p.evaluate(r => hinder.stand[r] === 'vrij' && hinder.vechtT < 60, r), m + ': ronde ' + (r + 1) + ' gaat open');
      }
      meld(await p.evaluate(() => level.spawns.every(s => s.kind !== 'jasusi' || s.used)), m + ': iedereen is langsgekomen');
    } catch (e){ fouten++; console.log('FOUT', m, e.message); }
    await p.close();
  }
  await b.close(); srv.close(); console.log(fouten ? fouten + ' fout' : 'alles OK'); process.exit(fouten ? 1 : 0);
});
