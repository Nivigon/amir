// Proefrit door de winkels met diepte in Stad 23 (KW in index.html, "Winkels met diepte" in notities/kamers.md): elke deur in en uit,
// de toonbank, achter de toonbank sluipen naar de geheime kamer, de trap in Kofara, het winkelscherm, en dag, avond en nacht.
//   node tools/kamerwinkel_test.js [--deel deuren|sluip|betrapt|trap|licht] [--mwenge] [--rij: in Stad 28, alle winkels naast elkaar] [--shots map]      Exitcode 1 bij een misser
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const deel = opt('--deel'), shots = opt('--shots'), doe = d => !deel || deel === d;
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d || ''); }));
srv.listen(0, '127.0.0.1', async () => {
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1280, height: 720 } }); let fout = 0; const fouten = new Set();
  const zeg = (goed, naam, info) => { console.log((goed ? 'OK    ' : 'FOUT  ') + naam + (goed || info === undefined ? '' : '  ' + JSON.stringify(info))); if (!goed) fout++; };
  p.on('pageerror', e => fouten.add(e.message)); p.on('console', m => { if (/lus hangt|Error|ontbreekt/.test(m.text()) && !/net::ERR/.test(m.text())) fouten.add(m.text().slice(0, 200)); });
  p.on('response', r => { if (r.status() >= 400 && r.url().includes('127.0.0.1')) fouten.add(r.status() + ' ' + r.url()); });
  const K = p.keyboard, wacht = ms => p.waitForTimeout(ms), foto = async n => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await p.screenshot({ path: path.join(shots, n + '.png') }); } };
  const op = (f, a, t = 6000) => p.waitForFunction(f, a, { timeout: t, polling: 30 }).then(() => true, () => false);
  const nu = () => p.evaluate(() => { const b = binnenBij(world); return { id: b && b.kamer ? b.kamer.id : null, X: b ? Math.round((world - b.X0) / b._u) : Math.round(world), ph: Math.round(ph), trap: kwNu.trap, rise: +kwNu.rise.toFixed(2), s: +kwNu.s.toFixed(2), deur: +kwNu.deur.toFixed(2), achter: winkelGeheim.achter }; });
  const zet = async (id, X, f = -1) => { await p.evaluate(([id, X, f]) => { stadTrapFade = null; world = kamerX(kamerId(id), X); ph = 0; facing = f; kwTrapZet(null); winkelGeheim.achter = false; }, [id, X, f]); await wacht(350); };
  const e = async () => { await K.press('e', { delay: 60 }); };
  const kamer = (id, t) => op(id => { const b = binnenBij(world); return !stadTrapFade && (b && b.kamer ? b.kamer.id : null) === id; }, id, t);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await p.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_LEVELS !== 'undefined', null, { timeout: 120000 }); await wacht(600);
  await p.evaluate(([mw, rij]) => { setLevel(STAD_LEVELS.indexOf(rij ? STAD_28 : STAD_23), STAD_LEVELS); if (mw){ duoKeuze.wapen = 'vuur'; wapenKeuzeLevel(rij ? STAD_28 : STAD_23); } beginPlay('medium'); }, [args.includes('--mwenge'), args.includes('--rij')]); await p.waitForFunction(() => running && !laadWacht && winkelKlaar(), null, { timeout: 90000 }); await wacht(800);
  if (doe('deuren')) for (const id of ['duka_huis', 'shani_huis', 'duka_hut', 'shani_hut', 'duka_kofara', 'shani_kofara']){
    const b = await p.evaluate(id => { const q = kamerId(id).kamer.rechts, d = kamerBuiten(q); world = d.x; ph = d.h; onGround = true; jump = null; return d; }, id); await wacht(500);
    await e(); zeg(await kamer(id), id + ': E bij de deur buiten brengt je binnen', b);
    let s = await nu(); zeg(s.ph < 2 && !s.trap, id + ': je staat op de vloer', s);
    await K.down('ArrowLeft'); await op(() => { const b = binnenBij(world); return b && (world - b.X0) / b._u < kamerRW(b.kamer) - KW.deurBij - 40; }, null, 4000); await K.up('ArrowLeft'); await wacht(500); s = await nu(); zeg(s.deur < 0.02, id + ': de deur valt achter je dicht', s); await foto('deur_dicht_' + id);
    await K.down('ArrowRight'); const open = await op(() => kwNu.deur > 0.6, null, 4000); await foto('deur_open_' + id); const uit = await kamer(null, 5000); await K.up('ArrowRight'); zeg(open && uit, id + ': de deur gaat open en je loopt naar buiten', await nu());
    zeg(await p.evaluate(b => Math.abs(world - b.x) < 260 && Math.abs(ph - b.h) < 14, b), id + ': je staat weer bij dezelfde deur', await p.evaluate(() => [world, ph]));
  }
  if (doe('sluip')) for (const id of ['duka_huis', 'duka_hut', 'duka_kofara']){
    const Q = await p.evaluate(id => kamerId(id).kamer.winkel, id), rug = () => p.evaluate(() => { dukaRegie = null; winkelGeheim.kans = 0; const M = winkelMan, b = binnenBij(world); M.pos = M.doel = kwPos(b.kamer, b.kamer.winkel.rug); M.fase = 'achterin'; M.klok = 60; dukaZet(M, 'rug'); });
    await zet(id, Q.r + 90); await K.down('ArrowLeft'); await wacht(900); await K.up('ArrowLeft'); let s = await nu(); zeg(!s.achter && s.X >= Q.r, id + ': de toonbank houdt je tegen', s); await foto('toonbank_' + id);
    zeg(await p.evaluate(() => (binnenEBij() || {}).soort === 'winkel'), id + ': E opent hier de winkel');
    await e(); await wacht(900); await foto('winkel_open_' + id); zeg(await p.evaluate(() => wkkAan()), id + ': de winkel is open'); await K.press('Escape'); await op(() => !wkkAan(), null, 2500); await p.evaluate(() => { if (typeof paused !== 'undefined' && paused) togglePause && togglePause(); }).catch(() => {}); await wacht(300);
    await K.down('ArrowLeft'); await K.press('ArrowUp', { delay: 90 }); await wacht(900); await K.up('ArrowLeft'); s = await nu(); zeg(!s.achter, id + ': kijkt Duka, dan kom je er niet overheen', s);
    await zet(id, Q.r + 45); await rug(); await wacht(250); await K.down('ArrowLeft'); await K.press('ArrowUp', { delay: 90 }); await op(() => winkelGeheim.achter && onGround, null, 2500); await K.up('ArrowLeft'); s = await nu(); zeg(s.achter && s.X < Q.r, id + ': springen terwijl hij niet kijkt brengt je erachter', s);
    await K.down('ArrowDown'); await wacht(150); await K.down('ArrowLeft'); await op(q => (world - binnenBij(world).X0) / binnenBij(world)._u < q + 22, Q.deur, 15000); await foto('achter_' + id); await K.up('ArrowLeft'); await K.up('ArrowDown'); await wacht(150); s = await nu(); zeg(s.achter && Math.abs(s.X - Q.deur) < 34, id + ': bukkend haal je het doek', s);
    await e(); zeg(await kamer(Q.naar), id + ': E bij het doek brengt je in de geheime kamer', await nu()); await foto('geheim_' + id);
    zeg(await p.evaluate(() => kisten.some(k => Math.abs(k.x - world) < 2500 && k.kamer)), id + ': daar staat een kist');
    await K.down('ArrowRight'); await op(() => { const E = binnenEBij(); return E && E.soort === 'boog'; }, null, 3000).then(() => K.up('ArrowRight')); await e(); zeg(await kamer(id), id + ': en je kunt terug', await nu()); s = await nu(); zeg(!s.achter && s.X > Q.r, id + ': terug sta je voor de toonbank', s);
  }
  if (doe('betrapt')) for (const id of ['duka_huis', 'duka_hut', 'duka_kofara']){
    const Q = await p.evaluate(id => kamerId(id).kamer.winkel, id); await zet(id, Q.r + 45);
    await p.evaluate(q => { winkelGeheim.achter = true; winkelGeheim.land = true; dukaRegie = null; world = kamerX(binnenBij(world), q); winkelMan.fase = 'actie'; dukaZet(winkelMan, 'gaap'); }, (Q.duka + Q.deur) / 2); await K.down('ArrowLeft');
    const ziet = await op(() => !!dukaRegie, null, 6000); await K.up('ArrowLeft'); await wacht(500); await foto('betrapt_' + id); zeg(ziet, id + ': Duka betrapt je achter de toonbank', await nu());
    const klaar = await op(() => !dukaRegie && onGround, null, 14000); await wacht(300); const s = await nu(); zeg(klaar && !s.achter && s.X >= Q.r && s.id === id, id + ': en je staat weer voor de toonbank', s);
  }
  if (doe('trap')){
    await zet('duka_kofara', 330); await K.down('ArrowLeft'); await op(() => (world - binnenBij(world).X0) / binnenBij(world)._u < 60, null, 5000); await K.up('ArrowLeft'); let s = await nu(); zeg(!s.trap && s.rise === 0, 'lopen gaat voor de trap langs, je blijft beneden', s);
    await zet('duka_kofara', 120, 1); await K.down('ArrowRight'); await op(() => (world - binnenBij(world).X0) / binnenBij(world)._u > 138); await K.press('ArrowUp', { delay: 60 });
    zeg(await op(() => kwNu.trap, null, 1500), 'een sprong bij de onderste tree zet je op de trap', await nu()); await op(() => kwNu.rise > 1.3, null, 4000); await foto('trap_halverwege'); zeg(await kamer('shani_kofara'), 'doorlopen brengt je bij Bibi Shani', await nu()); await wacht(900); s = await nu(); zeg(s.id === 'shani_kofara' && s.trap, 'met de pijl nog ingedrukt blijf je boven op je tree staan', s); await K.up('ArrowRight'); await foto('trap_boven_op');
    await K.down('ArrowLeft'); await op(() => kwNu.rise > -0.3, null, 3000); await foto('trap_boven_half'); const los = await op(() => !kwNu.trap, null, 4000); await wacht(250); await K.up('ArrowLeft'); s = await nu(); zeg(los && s.rise === 0 && s.id === 'shani_kofara', 'boven stap je om het muurtje de kamer in', s);
    await zet('shani_kofara', 150, 1); await K.down('ArrowRight'); await op(() => (world - binnenBij(world).X0) / binnenBij(world)._u > 330, null, 5000); await K.up('ArrowRight'); s = await nu(); zeg(!s.trap && s.id === 'shani_kofara', 'boven loop je gewoon voor het muurtje langs naar de deur', s);
    await zet('shani_kofara', 150, 1); await K.down('ArrowRight'); await op(() => (world - binnenBij(world).X0) / binnenBij(world)._u > 182); await K.press('ArrowUp', { delay: 60 }); zeg(await kamer('duka_kofara'), 'een sprong bij het muurtje brengt je weer omlaag', await nu()); await wacht(900); s = await nu(); zeg(s.id === 'duka_kofara' && s.trap, 'en daar blijf je beneden', s); await K.up('ArrowRight'); await foto('trap_omlaag');
    await K.down('ArrowLeft'); const af = await op(() => !kwNu.trap, null, 5000); await wacht(200); await K.up('ArrowLeft'); s = await nu(); zeg(af && s.rise === 0, 'en onderaan sta je weer op de vloer', s);
  }
  if (doe('licht')) for (const [i, t] of [[0, 'dag'], [1, 'avond'], [2, 'nacht']]) for (const id of ['duka_huis', 'shani_huis', 'duka_hut', 'shani_hut', 'duka_kofara', 'shani_kofara']){
    await p.evaluate(i => vhLichtZet(i), i); await zet(id, /hut/.test(id) ? 285 : /kofara/.test(id) ? 435 : 365, 1); await wacht(300); await foto('licht_' + t + '_' + id);
    const k = await p.evaluate(() => { kamerG.b = binnenBij(world); return kmBuiten().zon; }); zeg(k === [1, 0.45, 0][i], id + ', ' + t + ': het licht van buiten past erbij', k);
  }
  for (const f of await p.evaluate(() => typeof FOUT_GEZIEN === 'undefined' ? [] : [...FOUT_GEZIEN])) fouten.add(f);
  if (args.includes('--mwenge')) zeg(await p.evaluate(() => vuurAan()), 'dit was met Mwenge');
  zeg(!fouten.size, 'geen fouten in de console', [...fouten]); await br.close(); srv.close(); process.exitCode = fout ? 1 : 0; setTimeout(() => process.exit(), 200);
});
