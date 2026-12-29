// Jasusi, de spion: de sandbox (actief, vermomd, E, de onthulling, de aanval, een klap dood) en The Raid in Co-op solo
// (vermomd in het dorp, toeslaan met de melding, sluipen naar de binnenkant van de poort, saboteren met de gele balk,
// de deur van het huis als de poort kapot is; de kalebas stelen zit in jasusi_buit_test.js). Maakt schermafdrukken en meldt OK of FOUT.
// node tools/jasusi_test.js [uitmap]          (standaard /tmp/jasusi)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/jasusi';
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp',
               '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const fout = [];
  p.on('pageerror', e => { fout.push(e.message); console.log('fout:', e.message); });
  p.on('response', r => { if (r.status() === 404) console.log('404:', r.url()); });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' });
  const wacht = ms => p.waitForTimeout(ms);
  const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  try {
    // ---- de sandbox ----
    await p.goto(url);
    await p.waitForFunction(() => typeof startSandbox === 'function'); await wacht(1200);
    await p.evaluate(() => { startSandbox(); godMode = true; });
    await p.waitForFunction(() => running && !laadWacht, null, { timeout: 60000 });
    await p.evaluate(() => { window.__stem = []; const o = banStemSpeel; banStemSpeel = (k, v) => { __stem.push(k.pool[0].src.split('/').pop()); return o(k, v); }; });   // welke regels hij zegt
    await p.evaluate(() => { sbFromRight = false; sbSpawn('jasusi_goed', -1, world - 220); });
    await wacht(1500); await foto('sb_vermomd');
    meld(await p.evaluate(() => jasusis.length === 1 && jasusis[0].state === 'goed'), 'vermomd in de sandbox');
    meld(await p.evaluate(() => !hitJasusi(jasusis[0])), 'vermomd is hij niet te raken');
    await p.evaluate(() => jasE());
    await wacht(400); await foto('sb_e');
    meld(await p.evaluate(() => jasZegMap.size === 1), 'E: hij zegt iets');
    await p.evaluate(() => jasOnthul(jasusis[0]));
    await wacht(700); await foto('sb_onthul_1');
    await wacht(1400); await foto('sb_onthul_2');
    meld(await p.evaluate(() => jasLachGehad.size === 1), 'de lach bij de onthulling');
    await wacht(1500); await foto('sb_actief');
    const st = await p.evaluate(() => jasusis[0] && jasusis[0].state);
    meld(['idle', 'aanval', 'ren', 'inzet', 'herstel'].includes(st), 'na de onthulling is hij actief (' + st + ')');
    // de aanval: wachten tot hij steekt
    let raakt = false;
    for (let i = 0; i < 40 && !raakt; i++){ await wacht(150); raakt = await p.evaluate(() => jasusis[0] && jasusis[0].state === 'aanval' && jasusis[0].frame >= JAS_STEEK.raak); }
    await foto('sb_steek');
    meld(raakt, 'hij steekt');
    meld(await p.evaluate(() => hitJasusi(jasusis[0]) && jasusis[0].state === 'dood'), 'een klap dood');
    await wacht(2500); await foto('sb_dood');
    const stem = await p.evaluate(() => __stem);
    meld(stem.some(n => /jasusi_(groet_|dadels)/.test(n)), 'vermomd: een groet of de dadels (' + stem.join(', ') + ')');
    meld(stem.some(n => /jasusi_lach/.test(n)), 'de lach bij de onthulling');
    meld(stem.includes('jasusi_sterf.mp3'), 'de sterfregel');
    await p.evaluate(() => { sbSpawn('jasusi', -1, world - 600); });
    await wacht(1500); await foto('sb_spy');
    meld(await p.evaluate(() => jasusis.some(s => s.state !== 'dood' && s.state !== 'goed')), 'Spy: meteen actief');

    // ---- The Raid in Co-op solo ----
    await p.goto(url);
    await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await wacht(1500);
    await p.evaluate(() => mpSoloOpen()); await wacht(800);
    await p.evaluate(() => { pvp.inst.kaart = 'raid'; mpStart(); });
    await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 });
    await p.evaluate(() => { window.__stem = []; const o = banStemSpeel; banStemSpeel = (k, v) => { __stem.push(k.pool[0].src.split('/').pop()); return o(k, v); }; });
    await p.evaluate(() => { pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; godMode = true; const h = document.getElementById('hint'); if (h) h.style.display = 'none'; });
    await wacht(1200);
    const n0 = await p.evaluate(() => jasusis.filter(s => s.state === 'goed').length);
    meld(n0 === 1, 'een dadelverkoper in het dorp (' + n0 + ')');
    const w = await p.evaluate(() => { const q = raidWal(), h = raidHuis(); return { px: raidPoortX(q), hx: raidPoortX(h), f: !!q.f, xs: jasusis.map(s => Math.round(s.x)) }; });
    console.log('poort', Math.round(w.px), 'huis', Math.round(w.hx), 'spionnen', w.xs);
    meld(w.xs.every(x => (x - w.px) * (x - w.hx) < 0), 'ze staan tussen de poort en het huis');
    // vermomd wandelen: de speler ver weg, dan lopen ze binnen het dorp heen en weer, en een kijkt om
    await p.evaluate(px => { world = px + 900; for (const s of jasusis){ s.loopt = true; s.goedT = 20; s.kijkT = 30; } }, w.px);
    await wacht(3000);
    const wl = await p.evaluate(() => jasusis.map(s => ({ x: Math.round(s.x), set: s.set })));
    meld(wl.some((q, i) => Math.abs(q.x - w.xs[i]) > 80 && q.set === 'loop'), 'vermomd wandelen ze door het dorp (' + JSON.stringify(wl) + ')');
    meld(wl.every(q => (q.x - w.px) * (q.x - w.hx) < 0), 'en blijven in het dorp');
    await p.evaluate(() => { jasusis[0].kijkT = 0; jasusis[0].loopt = true; world = jasusis[0].x + 600; });   // alleen een wandelaar kijkt om
    let kijkt = false;   // zit hij nog in een groet of het aanbieden, dan kijkt hij daarna om
    for (let i = 0; i < 12 && !kijkt; i++){ await wacht(250); kijkt = await p.evaluate(() => jasusis[0].set === 'kijk'); }
    await foto('raid_kijk');
    meld(kijkt, 'af en toe kijkt hij schichtig om');
    await p.evaluate(() => { jasusis[0].kijkT = 30; jasusis[0].loopt = true; jasusis[0].goedT = 20; });
    await wacht(3200); await foto('raid_wandel');
    await p.evaluate(x => { world = x; ph = 0; facing = -1; }, w.xs[0] + 200);
    await wacht(2500); await foto('raid_vermomd');
    // toeslaan: de speler ver buiten, de balk kort
    await p.evaluate(px => { RAID_JAS.sabo.wal = 2; RAID_JAS.sabo.huis = 2; RAID_JAS.eerst.wal = 2.5; RAID_JAS.eerst.huis = 2.5; world = px + 900; ph = 0; facing = -1;
                             pvp.coop.jasRonde = 3; pvp.coop.jasZak = Object.assign(pvp.coop.jasZak || {}, { kooi: [false, false, false, false, false, false] });   // de poort, niet de kooi
                             jasToeslaan(pvp.coop, jasDorp()); }, w.px);
    await wacht(300);
    meld(await p.evaluate(() => pvp.banner === 'Spies have been spotted in the village!'), 'de melding Spies have been spotted in the village!');
    await p.evaluate(px => { world = px + 900; }, w.px);
    let sabo = false;
    for (let i = 0; i < 200 && !sabo; i++){ await wacht(250); sabo = await p.evaluate(() => jasusis.some(s => s.state === 'sabo')); if (!sabo) await p.evaluate(px => { world = px + 900; }, w.px); }
    await p.evaluate(() => { const s = jasusis.find(s => s.state === 'sabo'); world = s.x - CHAR_H * nowScale() * 2.8; });   // binnen, maar buiten zijn aggro: anders valt hij ons aan
    await wacht(900); await foto('raid_sabo');
    meld(sabo, 'een spion saboteert de poort van binnenuit');
    meld(await p.evaluate(() => jasusis.find(s => s.state === 'sabo').saboMax === RAID_JAS.eerst.wal), 'het eerste leven van de poort duurt langer (RAID_JAS.eerst)');
    meld(await p.evaluate(() => pvp.banner === JAS_MELD.begin.wal), 'de melding: A spy is sabotaging the gate from inside!');
    meld(await p.evaluate(() => { const k = document.querySelector('#mpdoelst .rdb.sabo'); return !!k && /SPY AT THE GATE/.test(k.textContent); }), 'het bord van de poort: SPY AT THE GATE');
    meld(await p.evaluate(() => !__stem.includes('jasusi_verraad.mp3')), 'buiten de dichte poort hoor je "Ze gate opens from inside!" niet (jasHoor)');
    const hp0 = await p.evaluate(() => raidWal().hp);
    await p.evaluate(px => { world = px + 900; }, w.px);
    await wacht(500); await foto('raid_sabo_pijl');
    meld(await p.evaluate(() => jasWijsLijst.some(q => q.x < 0 || q.x > W)), 'buiten beeld: de pijl aan de rand naar de spion');
    await wacht(2100);
    const hp1 = await p.evaluate(() => raidWal().hp);
    meld(hp1 < hp0, 'de balk vol: een leven van de poort (' + hp0 + ' -> ' + hp1 + ')');
    meld(await p.evaluate(() => pvp.banner === JAS_MELD.raak.wal), 'de melding: The spy damaged the gate!');
    // dichtbij en bereikbaar: hij valt aan
    const sp = await p.evaluate(() => jasusis.find(s => s.state === 'sabo').x);
    await p.evaluate(x => { world = x - 180; ph = 0; }, sp);
    await wacht(900);
    meld(await p.evaluate(() => !jasusis.some(s => s.state === 'sabo')), 'een speler dichtbij: hij laat de poort los en vecht');
    await foto('raid_vecht');
    // de poort kapot: naar de deur van het huis
    await p.evaluate(px => { raidPoortZet(0); world = px + 900; }, w.px);
    let huis = false;
    for (let i = 0; i < 260 && !huis; i++){ await wacht(250); huis = await p.evaluate(() => jasusis.some(s => s.state === 'sabo' && s.saboK === 'huis')); }
    meld(huis, 'de poort kapot: hij saboteert de deur van het dorpshoofd');
    if (huis){ await p.evaluate(() => { const s = jasusis.find(s => s.saboK === 'huis'); world = s.x + 500; }); await wacht(600); await foto('raid_huis'); }
    // het plafond per aanslag (RAID_JAS.max): na een leven van de deur glipt hij het dorp uit
    if (huis){
      const h0 = await p.evaluate(() => { window.__ban = []; const o = mpcBanner; mpcBanner = (t, ...r) => { __ban.push(t); return o(t, ...r); }; return raidHuis().hp; });
      await p.evaluate(() => { const s = jasusis.find(s => s.saboK === 'huis'); world = s.x + 520; });
      let klaar = false;
      for (let i = 0; i < 40 && !klaar; i++){ await wacht(250); klaar = await p.evaluate(() => jasusis.some(s => s.klaar)); }
      const h1 = await p.evaluate(() => raidHuis().hp);
      meld(klaar && h1 === h0 - 1, 'na ' + 'een leven van de deur (' + h0 + ' -> ' + h1 + ') glipt hij weg (RAID_JAS.max)');
      meld(await p.evaluate(() => { const s = jasusis.find(s => s.klaar); return !!s && s.state !== 'sabo' && jasRaidDoel(s).k === 'vlucht'; }), 'hij saboteert niet opnieuw maar vlucht het dorp uit');
      await p.evaluate(() => { for (const s of jasusis) if (s.klaar) jasOntsnapt(s); });
      meld(await p.evaluate(() => __ban.includes('The spy slipped away.') && !__ban.includes('The spies escaped with your valuables!')), 'de melding: The spy slipped away.');
    }
    // de kooi van het dorpshoofd: een spion maakt hem open, het beest loopt rond de kooi en valt alleen aan wie dichtbij komt
    const kooi = await p.evaluate(() => { const k = dkLijst.find(k => k.open === 'spion'); return k && { x: k.x, fase: k.st.fase }; });
    meld(kooi && kooi.fase === 'dicht', 'de kooi bij de baobab staat dicht (' + JSON.stringify(kooi) + ')');
    if (kooi){
      await p.evaluate(x => { jasusis.length = 0; const s = makeJasusi(x + 900, -1, false); s.base = 0; s.raid = true; s.doelK = 'kooi'; jasusis.push(s);
                              RAID_JAS.sabo.kooi = 1.5; world = x + 3800; ph = 0; }, kooi.x);
      let open = false;
      for (let i = 0; i < 80 && !open; i++){ await wacht(250); open = await p.evaluate(() => hyenas.some(h => h.terrein)); }
      meld(open, 'de spion maakt de kooi open en het beest stapt eruit');
      await wacht(5000);
      const ver = await p.evaluate(x => hyenas.filter(h => h.terrein).map(h => Math.abs(h.x - x) / (CHAR_H * nowScale())), kooi.x);
      meld(ver.length && ver.every(d => d < 4.5), 'speler ver weg: het beest blijft rond de kooi (' + ver.map(d => d.toFixed(1)) + ' Amir)');
      await p.evaluate(x => { world = x + 600; }, kooi.x); await wacht(2500); await foto('raid_kooi');
      meld(await p.evaluate(() => hyenas.some(h => h.terrein && (h.state === 'storm' || h.state === 'dreigen' || (h.state === 'komen' && h.show === 'loop')))), 'speler dichtbij: het beest valt aan');
    }
    meld(fout.length === 0, 'geen fouten in de console (' + fout.length + ')');
  } catch (e){ console.log('FOUT', e.message); fouten++; }
  await b.close(); srv.close();
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  process.exit(fouten ? 1 : 0);
});
