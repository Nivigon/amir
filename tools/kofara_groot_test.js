// Groot Kofara (Stad 26, RGRENS): loopt van de start naar links tot de rotswand, klimt via de kraam op de galerij van de ruine, zet de
// map klein en weer groot, en kijkt of klein ophoudt waar Kofara (MP_COOP_LEVEL) nu ophoudt. Fouten in de console en 404's tellen mee.
//   node tools/kofara_groot_test.js [--breed 960 --hoog 540] [--shots map]
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const shots = arg('--shots', null); let mis = 0;
const zeg = (ok, naam, uit) => { if (!ok) mis++; console.log((ok ? 'OK    ' : 'FOUT  ') + naam + (uit !== undefined ? '  ' + JSON.stringify(uit) : '')); };
(async () => {
  const s = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { if (e){ r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': T[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); }));
  await new Promise(o => s.listen(0, '127.0.0.1', o));
  const url = 'http://127.0.0.1:' + s.address().port, b = await chromium.launch(), p = await b.newPage({ viewport: { width: +arg('--breed', 960), height: +arg('--hoog', 540) } }), K = p.keyboard, fout = [];
  p.on('pageerror', e => fout.push(e.message)); p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(url)) fout.push(r.status() + ' ' + r.url()); });
  await p.route(u => !u.href.startsWith(url), r => r.abort());   // nooit een regel naar de echte testlog
  await p.goto(url + '/index.html'); await p.waitForFunction(() => typeof setLevel === 'function' && typeof STAD_26 === 'object'); await p.waitForTimeout(1000);
  await p.evaluate(() => { setLevel(STAD_LEVELS.indexOf(STAD_26), STAD_LEVELS); beginPlay('medium'); });
  await p.waitForFunction(() => running && !laadWacht && vhStartLv === level, null, { timeout: 90000 }); await p.waitForTimeout(800);
  const foto = async n => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await p.screenshot({ path: path.join(shots, n + '.png') }); } };
  const nu = () => p.evaluate(() => ({ a: +vhA(world).toFixed(2), ph: Math.round(ph) })), knop = () => p.evaluate(() => document.getElementById('rotsgrensknop').click());
  const naar = async (k, wat, w, ms) => { await K.down('Shift'); await K.down(k); const ok = await p.waitForFunction(wat, w, { timeout: ms || 40000, polling: 50 }).then(() => 1, () => 0); await K.up(k); await K.up('Shift'); await p.waitForTimeout(400); return !!ok; };
  zeg((await p.evaluate(() => MPC_LIJSTEN.reduce((n, q) => n + q.l().length, 0))) === 0, 'geen vijanden');
  zeg(Math.abs((await nu()).a + 7.5) < 0.3, 'start in de straat van klein Kofara', await nu()); await foto('1_start');
  // klein: de grens op dezelfde plek als nu in Co-op (huisMarge: 3,5 Amir links van het linkerhuis)
  await knop(); await p.waitForTimeout(200); zeg(await p.evaluate(() => level.rotsgrens.dicht && rgKnop.textContent === 'Map: Small'), 'de knop zet de map klein');
  await naar('ArrowLeft', () => world <= rgX() + 60); await p.waitForTimeout(1200);
  const kl = await p.evaluate(() => { const A = CHAR_H * nowScale(); return { grens: +((stadGevelMaat(level.stad.gevels[2], nowScale()).left - endWall()) / A).toFixed(2), amir: +((world - endWall()) / A).toFixed(2) }; });
  zeg(Math.abs(kl.grens - (await p.evaluate(() => PVP_LEVEL.huisMarge))) < 0.02 && kl.amir < 0.35, 'klein houdt op waar Kofara nu ophoudt', kl); await foto('2_klein');
  await knop(); await p.waitForTimeout(1200); await foto('3_open');
  const F0 = await p.evaluate(() => filterTraagTot);
  await naar('ArrowLeft', () => world < stadGevelMaat(level.stad.gevels[3], nowScale()).left + 100); await foto('4_ruine');
  // het skelet zwaait op de klok, met kleine stapjes; de vogels weten hun plek op dit scherm
  await p.evaluate(() => { world = level.props.find(q => q.kind === 'kof_skelet').x + 300; camVast = true; }); await p.waitForTimeout(400);
  const zw = await p.evaluate(async () => { const q = level.props.find(o => o.kind === 'kof_skelet'), h = [];
    for (let i = 0; i < 240; i++){ await new Promise(requestAnimationFrame); h.push([stadNu(), zwaaiHoek(PROPS.kof_skelet.zwaai, q.x)]); }
    let snel = 0; for (let i = 1; i < h.length; i++) if (h[i][0] > h[i - 1][0]) snel = Math.max(snel, Math.abs(h[i][1] - h[i - 1][1]) / Math.max(0.016, h[i][0] - h[i - 1][0]));
    const v = h.map(q => q[1]); return { ruim: +(Math.max(...v) - Math.min(...v)).toFixed(3), snel: +snel.toFixed(2) }; });
  zeg(zw.ruim > 0.01 && zw.ruim < 0.4 && zw.snel < 0.6, 'het skelet zwaait rustig mee met de wind', zw); await foto('4b_skelet');
  const vg = await p.evaluate(() => { const l = endWall(), n = KOE.plek.kofara.flatMap(P => P.leden ? raafNieuw(P, nowScale()) : [koeNieuw(P, nowScale())]).map(B => !!B && B.x > l - 50 && B.x < 0); return { plekken: n.length, goed: n.filter(Boolean).length, inLevel: !!koeS, plan: koeS && koeS.plan.length + koeS.vogels.length }; });
  zeg(vg.goed === vg.plekken && vg.inLevel, 'de witte vogel en de raven hebben hun plekken', vg);
  zeg(await naar('ArrowLeft', () => world <= endWall() + 60), 'door tot de rotswand', await nu()); await p.waitForTimeout(1200); await foto('5_grot');
  // de kraam op en dan de galerij: eerst de toonbank, dan het dak, dan naar rechts de galerij op
  await p.evaluate(() => { world = level.stad.kramen[level.stad.kramen.length - 1].x; ph = 0; onGround = true; jump = null; camVast = true; }); await p.waitForTimeout(250);
  const spring = async k => { if (k) await K.down(k); await K.down('ArrowUp'); await p.waitForTimeout(450); await K.up('ArrowUp'); if (k) await K.up(k); await p.waitForTimeout(700); };
  const pad = []; for (let i = 0; i < 4 && (await nu()).ph < 250; i++){ await spring(); pad.push((await nu()).ph); }
  zeg((await nu()).ph > 250, 'op het rieten dak', pad);
  for (let i = 0; i < 2 && (await nu()).ph < 390; i++) await spring('ArrowRight');
  zeg((await nu()).ph > 390, 'van het dak op de galerij', await nu()); await foto('6_galerij');
  // klein zetten terwijl hij in het nieuwe deel staat: hij komt rechts van de rotsen
  await knop(); await p.waitForTimeout(500); zeg(await p.evaluate(() => world >= rgX() && Math.abs(ph) < 2), 'dicht: hij staat weer in klein Kofara', await nu());
  await p.setViewportSize({ width: 1280, height: 720 }); await p.waitForTimeout(900); zeg(await p.evaluate(() => world >= rgX() - 1), 'ook na een ander venster');
  await knop(); zeg((await p.evaluate(() => filterTraagTot)) === F0, 'geen dure filters (slow in F9)');
  zeg(await naar('ArrowRight', () => vhA(world) > 1, 0, 40000), 'naar rechts tot The Dye Yard', await nu());
  zeg(!fout.length, 'geen fouten of 404', fout.slice(0, 5));
  await b.close(); s.close(); console.log(mis ? mis + ' FOUT' : 'alles goed'); process.exit(mis ? 1 : 0);
})();
