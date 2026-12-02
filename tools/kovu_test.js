// Proefrit voor Kovu, War Veteran's Scar (KOVU) in Test 104: zes levens, de stok naast Kovu (zijn beeld en zijn effect),
// omsingeld door drie bandieten ontwaakt hij (gloed, trager, taaier), de knikkerzak geeft precies 1 op 4 een speciale
// treffer met een groene flits, en geen fouten of 404's in de console.
// node tools/kovu_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] || null;
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = new Set(); let fout = 0;
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  page.on('requestfailed', r => { if (!r.url().includes('127.0.0.1')) fouten.delete('console: Failed to load resource: ' + r.failure().errorText); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  const schiet = async naam => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, naam + '.png') }); } };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_104 !== 'undefined');
  await page.waitForTimeout(1500);
  for (const naast of ['hout', 'klauw', 'goud', 'ardhi']){
    await page.evaluate(n => {
      duoKeuze.kovuNaast = n; duoKeuzeDoor = true; kovuUitlegGezien = true;   // het uitlegvenster pauzeert het spel
      const lv = JSON.parse(JSON.stringify(TEST_104)); lv.bandietGolf = null; lv.tips = [];
      setLevel(0, [lv]); beginPlay('medium');
    }, naast);
    await page.waitForFunction(() => running && stokAan() && !laadWacht, null, { timeout: 120000 });
    await page.waitForTimeout(1500);
    const st = await page.evaluate(() => ({ levens: levensStart(), lives, skin: stokSkinNu(), hout: stokHoutNu(), aan: kovuAan() }));
    const hout = { hout: 1, klauw: 2, goud: 3, ardhi: 4 }[naast];
    ok(naast + ': zes levens, het gemengde paar en het effect van de stok ernaast', st.levens === 6 && st.lives === 6 && st.aan && st.hout === hout
      && st.skin === (naast === 'hout' ? 'kovu1' : 'kovu_' + naast), st);
    await page.waitForFunction(() => { const B = stokSkinBank[stokSkinNu()]; return B && B.staan && B.staan[0].complete; }, null, { timeout: 30000 });
    await page.waitForTimeout(500);
    await schiet(naast + '_0_alleen');
    // drie bandieten om hem heen: hij ontwaakt
    await page.evaluate(() => {
      for (const dx of [-160, 170, -260]){ const b = makeBandiet(playerX() + dx, dx < 0 ? 1 : -1, false); b.base = 0; bandieten.push(b); }
    });
    await page.waitForTimeout(400);
    const w = await page.evaluate(() => ({ n: kovuN, wakker: kovuWakker, traag: kovuTraagK(bandieten[0]), ver: kovuTraagK({ x: playerX() - 2000 }) }));
    ok(naast + ': drie bandieten om hem heen, hij ontwaakt, in de buurt 15% trager', w.wakker && w.n >= 3 && Math.abs(w.traag - 0.85) < 1e-9 && w.ver === 1, w);
    await page.waitForTimeout(600);
    await schiet(naast + '_1_wakker');
    if (naast === 'hout'){
      const t = await page.evaluate(() => { invuln = 0; const l0 = lives; hurtPlayer(true, 1); const l1 = lives; invuln = 0; lives = 6; drawLives(); return { l0, l1 }; });
      ok('een klap kost 0,8 leven', Math.abs(t.l0 - t.l1 - 0.8) < 1e-9, t);
      const z = await page.evaluate(() => { kovuZak = null; let n = 0; for (let i = 0; i < 8; i++) if (kovuTreffer(bandieten[0]) > 1) n++; return n; });
      ok('knikkerzak: precies 2 speciale treffers in 8', z === 2, z);
      const s = await page.evaluate(() => {
        const b = bandieten[0], klap = zak => { kovuZak = [zak]; const hp0 = b.hp; atkStok = 'slag'; atkFrame = 6; b.hp--; stokSchade(b); atkStok = null; atkFrame = -1; return hp0 - b.hp; };
        b.hp = 50; kovuFlitsen.length = 0;
        const gewoon = klap(false), speciaal = klap(true);
        return { gewoon, speciaal, flits: kovuFlitsen.length };
      });
      ok('een speciale treffer doet 1,5 keer de stokschade, met een flits', s.flits === 1 && Math.abs(s.speciaal - 1.5 * s.gewoon) < 1e-6, s);
      await page.waitForTimeout(120);
      await schiet('hout_2_flits');
    }
    // weg met de bandieten: de gloed ebt weg
    await page.evaluate(() => { bandieten.length = 0; });
    await page.waitForTimeout(1500);
    const eb = await page.evaluate(() => ({ wakker: kovuWakker, gloed: kovuGloedK }));
    ok(naast + ': zonder vijanden slaapt hij weer, de gloed ebt', !eb.wakker && eb.gloed < 0.8 && eb.gloed > 0, eb);
    await page.evaluate(() => { running = false; });
  }
  for (const f of [...fouten]) if (f.includes('ERR_TUNNEL')) fouten.delete(f);   // de updates van GitHub, onbereikbaar in de proefomgeving
  ok('geen fouten of 404', fouten.size === 0, [...fouten].slice(0, 8));
  console.log(fout ? fout + ' fout(en)' : 'alles in orde');
  await browser.close(); srv.close();
  process.exit(fout ? 1 : 0);
});
