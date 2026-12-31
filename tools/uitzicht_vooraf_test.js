// Het nieuwe uitzicht vooraf klaar (VW): in Survival wordt de verte van na de wissel (dag, avond, nacht) tijdens de winkel en de pauze
// in stukjes gebakken. Deze test speelt de wissel na en kijkt of er dan niets meer gebakken hoeft te worden, of het beeld precies gelijk
// is aan de oude weg, en of er niets blijft hangen (camera, uitzicht, tekenstapel).
//   node tools/uitzicht_vooraf_test.js            alle maps
//   node tools/uitzicht_vooraf_test.js ishmul     een map (ishmul, dye, toren; The Raid heeft geen stad in de verte)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), KAARTEN = process.argv[2] ? [process.argv[2]] : ['ishmul', 'dye', 'toren'];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, '127.0.0.1', async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); let mis = 0;
  const ok = (wat, goed, bij) => { console.log((goed ? 'OK   ' : 'FOUT ') + wat + (bij === undefined ? '' : '  ' + JSON.stringify(bij))); if (!goed) mis++; };
  for (const kaart of KAARTEN){
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 640 } })).newPage(), fouten = new Set();
    page.on('pageerror', e => fouten.add(e.message));
    await page.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());
    await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await page.waitForFunction(() => typeof mpSoloOpen === 'function');
    await page.evaluate(() => tlogZet(TLOG.rolKey, 'designer')); await page.reload(); await page.waitForFunction(() => typeof mpSoloOpen === 'function'); await page.waitForTimeout(1000);
    // Soepel gaat op een trage computer vanzelf aan en bakt de rijen dan anders: hier vast uit, anders vergelijk je twee standen
    await page.evaluate(() => { beeldModus = 'scherp'; autoSoepel = false; resize(); });
    await page.evaluate(k => { mpSoloOpen(); mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = k; }); }, kaart); await page.waitForTimeout(400);
    await page.click('#mpwpspeer').catch(() => {}); await page.evaluate(() => mpStart());
    await page.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 }); await page.waitForTimeout(2000);
    // de ronde voor de wissel is klaar: naar de winkel
    const van = await page.evaluate(() => { godMode = true; const C = pvp.coop; C.ronde = 3; C.rij = []; C.volgVersie = null; for (const q of MPC_LIJSTEN) q.l().length = 0; C.fase = 'naarWinkel'; C.klok = 0.3; return mpcVersieNu; });
    await page.waitForFunction(() => VW.set && VW.tel > VW.elke, null, { timeout: 60000 }).catch(() => {});
    const klaar = await page.evaluate(() => ({ n: VW.klaar, straks: VW.set && VW.set.v, diepte: ctxDiepte, lagen: level.lagen, hoort: (mpcKaart().lagen || {})[mpcVersieNu] || MPC_VERSIE.lagen[mpcVersieNu] }));
    ok(kaart + ': tijdens de winkel gemaakt', klaar.n > 3 && klaar.straks && klaar.straks !== van && klaar.lagen === klaar.hoort, klaar);
    // de wissel zelf, met de camera waar iedereen de straat op gaat: hoeveel wordt er nog gebakken, en is het beeld gelijk
    const r = await page.evaluate(() => {
      const v = VW.set.v, w0 = world; world = wcKaart() ? wcP().brug : rmKaart() ? world : mpStarts()[pvpStartSlot()];
      mpcVersieZet(v); const nu = performance.now, t = nu.call(performance); performance.now = () => t;
      const teken = () => { ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); const g = H * 0.82 + camY; stadAchter(sceneCfg(), g - camY * 0.72, g); ctx.restore(); const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(cv, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
      const tel = () => Object.keys(stadBakken).length + vhaBak.size, n0 = tel(), s0 = stadStroken.filter(Boolean), r0 = stadVerteStrook;
      const a = teken(), nieuw = tel() - n0 + stadStroken.filter((S, i) => S && !s0.includes(S)).length + (stadVerteStrook !== r0 ? 1 : 0);
      for (const k in stadBakken) delete stadBakken[k]; stadStroken = []; stadVerteStrook = null; vhaBak = new Map(); vhaSleutel = '';
      const b = teken(); let anders = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i] && (i >> 2) % cv.width < cv.width - 1) anders++;   // de laatste kolom is een halve pixel, die verschilt ook tussen twee keer oud
      const vol = new Set(); for (let i = 0; i < a.length; i += 4000) vol.add(a[i] + ',' + a[i + 1] + ',' + a[i + 2]);
      performance.now = nu; world = w0; return { naar: v, nieuw, anders, kleuren: vol.size, diepte: ctxDiepte };
    });
    ok(kaart + ': bij de wissel niets meer te bakken', r.nieuw === 0, r); ok(kaart + ': het beeld is precies gelijk aan de oude weg', r.anders === 0 && r.kleuren > 5 && r.diepte === 0);
    // de gast hoort de versie van straks in 'cs', en de host gebruikt hem ook echt
    const g = await page.evaluate(() => { const C = pvp.coop, l = [], z = pvpZend; C.volgVersie = null; mpcVersieZet(mpcVersiesAan()[0]); const a = mpcVersiesAan()[1]; C.volgVersie = a; pvpZend = m => l.push(m); mpcVersieWissel(); pvpZend = z; return { a, nu: mpcVersieNu, bericht: l.map(m => m.v).join(), leeg: C.volgVersie }; });
    ok(kaart + ': de gekozen versie komt er ook', g.a === g.nu && g.bericht === g.a && g.leeg === null, g);
    // een gast: de versie van straks komt met 'cs' van de host, en dan bakt hij zelf vooruit
    const gast = await page.evaluate(() => { const C = pvp.coop, h = pvp.host, f = C.fase; VW.set = null; VW.klaar = 0; C.volgVersie = null; for (const k in stadBakken) delete stadBakken[k]; const nv = mpcVersiesAan().find(v => v !== mpcVersieNu); pvp.host = false; C.fase = 'winkel';
      mpCoopOntvang({ t: 'cs', r: C.ronde, s: C.score, k: C.kills, f: 'winkel', v: mpcVersieNu, nv }); for (let i = 0; i < 4; i++){ VW.tel = 0; vwStap(); } const r = { nv, set: VW.set && VW.set.v, n: VW.klaar }; pvp.host = h; C.fase = f; return r; });
    ok(kaart + ': een gast maakt hem ook vooraf', gast.set === gast.nv && gast.n === 4, gast);
    ok(kaart + ': geen fouten', !fouten.size, [...fouten].slice(0, 4)); await page.context().close();
  }
  await browser.close(); srv.close(); process.exit(mis ? 1 : 0);
});
