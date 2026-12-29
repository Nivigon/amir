// Test 118 (DEAL): Sinister Dealings, de straat rond Jasusi. Speelt hem door met een vaste tijdstap: drie spionnen, de les-ton, de kaart die
// het spel stilzet, en de markt (onschuldigen blijven wandelen, de spionnen onthullen zich, en wie bij een ton staat sloopt hem als je te laat bent).
// node tools/jasusi_deal_test.js [uitmap] [film]   (standaard /tmp/deal; film: ook elk beeld van de markt)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/deal', FILM = process.argv[3] === 'film';
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp',
               '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0, n = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => { fouten++; console.log('FOUT pagina:', e.message); });
  try {
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
    await p.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_118 !== 'undefined'); await p.waitForTimeout(800);
    await p.evaluate(() => { setLevel(TEST_LEVELS.indexOf(TEST_118), TEST_LEVELS); duoKeuzeDoor = true; beginPlay('normal'); });
    await p.waitForFunction(() => running && !laadWacht, null, { timeout: 60000 });
    await p.evaluate(() => { cancelAnimationFrame(lusId); window.__raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 1; window.__k = performance.now(); performance.now = () => window.__k; last = window.__k; godMode = true;
      window.tik = (n, dx) => { for (let i = 0; i < n; i++){ if (!paused){ world -= dx || 0; lives = Math.max(lives, 2); } window.__k += 1000 / 60; if (typeof loop === 'function') loop(window.__k); if (dealKaart) dealKaartStap(); } };
      window.A = CHAR_H * nowScale(); });
    const foto = m => p.screenshot({ path: UIT + '/' + m + '.jpg', type: 'jpeg', quality: 90 });
    const beeld = async m => { if (FILM) await foto(m + '_' + String(n++).padStart(4, '0')); };
    // loop: stappen van 1/30 s, dx per 1/60 s, tot de voorwaarde waar is
    const tot = async (f, max, dx, m) => { for (let i = 0; i < max; i++){ if (await p.evaluate(f)) return true; await p.evaluate(dx => tik(2, dx), dx || 0); if (m) await beeld(m); } return p.evaluate(f); };
    await foto('0_begin');
    for (let i = 0; i < 3; i++){
      meld(await tot(() => jasusis.some(s => jasLeeft(s) && Math.abs(s.x - world) < 1.6 * A), 500, 5), 'deel 1: spion ' + (i + 1) + ' komt');
      if (i === 1) await foto('1_spion');
      await p.evaluate(() => { for (const s of jasusis) if (jasLeeft(s)) hitJasusi(s); });
    }
    meld(await tot(() => dealS.fase === 'ton', 400, 5), 'alle drie dood: de opdracht om de ton te slopen');
    await p.evaluate(() => tik(4)); await foto('2_ton');
    await p.evaluate(() => { world = -4900; tik(2); }); meld(await p.evaluate(() => world === level.deal.stop), 'je kunt niet voorbij de ton');
    await p.evaluate(() => { world = tonnen[0].x + 0.7 * A; const l = lives; tonBreek(tonnen[0], 1, false); }); await p.evaluate(() => tik(20)); await foto('3_drank');
    meld(await p.evaluate(() => dealS.fase === 'drank'), 'de ton is stuk, er valt een kalebas uit');
    await p.evaluate(() => { world = tonnen[0].x; });
    meld(await tot(() => !!dealKaart && paused, 300), 'daarna staat het spel stil met de kaart');
    const w0 = await p.evaluate(() => { const w = world; tik(30, 5); return w === world; }); meld(w0, 'achter de kaart beweegt niets');
    await p.evaluate(() => tik(75)); await foto('4_kaart_a'); await p.evaluate(() => tik(40)); await foto('4_kaart_b'); await p.evaluate(() => tik(80)); await foto('4_kaart_c');
    if (FILM) for (let i = 0; i < 150; i++){ await p.evaluate(() => tik(2)); await beeld('kaart'); }
    await p.keyboard.press('Enter'); meld(await p.evaluate(() => !dealKaart && !paused && dealS.fase === 'markt'), 'Enter sluit de kaart, de markt begint');
    // de markt: lopen, de spionnen na een halve seconde neerslaan
    n = 0; const gezien = await p.evaluate(() => { window.__on = 0; window.__dood = 0; return tonnen.filter(t => !t.weg).length; });
    meld(gezien === 3, 'op de markt staan nog drie tonnen');
    let onschuldig = true, i = 0, teZien = new Set(), kaal = 0;
    while (i++ < 1500 && await p.evaluate(() => world > -10900)){
      await p.evaluate(() => {
        const dicht = jasusis.find(s => s.vermom && !s.goed && jasLeeft(s)), sab = jasusis.find(s => s.tonDuur && jasLeeft(s) && s.state !== 'goed' && Math.abs(s.x - world) < 3 * A);
        for (const s of [dicht, sab]) if (s && jasRaakbaar(s) && Math.abs(s.x - world) < 1.1 * A && (s.wachtTest = (s.wachtTest || 0) + 1) > 6){ hitJasusi(s); if (s.vermom) __on++; else __dood++; }
        const loopt = !(dicht && Math.abs(dicht.x - world) < 3 * A);
        tik(2, loopt ? 4 : 0);
      });
      if (i % 90 === 0) await foto('5_markt_' + String(i).padStart(4, '0'));
      await beeld('markt');
      // elke burger wordt echt getekend, ook in een andere kleur (die waren eerst onzichtbaar, 29-12-2026)
      if (i % 90 === 0) for (const [k, n] of await p.evaluate(() => jasusis.filter(s => s.vermom && s.state === 'goed').map(s => { const echt = ctx.drawImage; let n = 0; ctx.drawImage = () => { n++; }; try { jasBurgerTeken(s, 300, 300, jasScale(), 1, 300, 0, 1); } finally { delete ctx.drawImage; if (ctx.drawImage !== echt) ctx.drawImage = echt; } return [s.vermom + s.kl, n]; }))){ teZien.add(k); if (!n) kaal++; }
      onschuldig = onschuldig && await p.evaluate(() => jasusis.every(s => !s.vrede || s.state === 'goed'));
    }
    const eind = await p.evaluate(() => [__on, __dood, tonnen.filter(t => !t.weg).length, jasusis.filter(s => s.vrede).length, Math.round(world)]);
    meld(eind[0] === 5, 'vijf burgers bleken Jasusi (' + eind[0] + ')'); meld(eind[1] === 2 && eind[2] === 3, 'op tijd bij allebei de tonnen: die blijven heel (' + eind + ')');
    meld(!kaal && teZien.size > 6, 'elke burger is te zien, in ' + teZien.size + ' kleuren kleding' + (kaal ? ', onzichtbaar: ' + kaal : ''));
    meld(onschuldig, 'de onschuldigen blijven gewoon wandelen');
    // opnieuw, en nu te laat
    await p.evaluate(() => { restart(); }); await p.evaluate(() => { laadWacht = false; tik(2); });
    meld(await p.evaluate(() => dealS && dealS.fase === 'vecht' && !tonnen[0].weg), 'na een herstart weer vooraan');
    await p.evaluate(() => { dealS.fase = 'markt'; for (const s of level.spawns) if (!s.bezig) s.used = true; jasusis.length = 0; world = tonnen[2].x + 3.4 * A; });
    meld(await tot(() => tonnen[2].weg, 260), 'te laat: de ton valt uit elkaar'); await foto('6_te_laat');
    meld(await p.evaluate(() => jasusis.length === 1 && !hppotions.some(k => Math.abs(k.x - tonnen[2].x) < 300)), 'en de kalebas is weg');
  } catch (e){ fouten++; console.log('FOUT', e.message); }
  await b.close(); srv.close(); console.log(fouten ? fouten + ' fout' : 'alles OK'); process.exit(fouten ? 1 : 0);
});
