// De raven (RAAF, notities/raaf.md): zitten ze goed, schrikken ze samen, en klopt de verdeling met de witte vogel?
//   node tools/raaf_test.js regels               de regels, op een eigen klok, in The Raid
//   node tools/raaf_test.js beeld kaart map      schermbeelden: zittend en vier momenten van het wegvliegen (kaart: raid, poort, kofara of toren (The Broken Tower))
//   vlag --cb: het Chromebook-profiel; --klein: op 1366 x 768
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), A = process.argv.slice(2), VLAG = A.filter(a => a.startsWith('--')), [DEEL = 'regels', KAART = 'raid', UIT = 'raaf_beeld'] = A.filter(a => !a.startsWith('--'));
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
let mis = 0; const zeg = (goed, wat) => { if (!goed) mis++; console.log((goed ? 'goed  ' : 'MIS   ') + wat); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => {
  if (e){ if (/raaf|koereiger/.test(q.url)) zeg(false, '404 ' + q.url); r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPE[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); })).listen(0, async () => {
  const url = 'http://127.0.0.1:' + srv.address().port, klein = VLAG.includes('--klein'), b = await chromium.launch(), p = await b.newPage({ viewport: klein ? { width: 1366, height: 768 } : { width: 1920, height: 1080 } });
  p.on('pageerror', e => zeg(false, 'fout in de pagina: ' + e.message));
  p.on('console', m => { if (/is not defined|lus hangt|TypeError|ontbreekt: (raaf|koereiger|design)/.test(m.text())) zeg(false, m.text().slice(0, 200)); });
  await p.route(u => !u.href.startsWith(url), r => r.abort());
  if (VLAG.includes('--cb')) await p.addInitScript(() => localStorage.setItem('amir.chromebook', '1'));
  await p.goto(url + '/index.html', { waitUntil: 'commit', timeout: 60000 }); await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await p.waitForTimeout(800);
  if (KAART === 'kofara') await p.evaluate(() => { setLevel(STAD_LEVELS.indexOf(STAD_26), STAD_LEVELS); beginPlay('medium'); });
  else { await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(500); await p.evaluate(k => { window.mpcVersieKies = () => 'dag'; mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = k; }); mpStart(); }, KAART === 'toren' ? 'toren' : 'raid'); }
  await p.waitForFunction(() => running && !laadWacht && koeMeta && raafMeta, null, { timeout: 420000 });
  await p.evaluate(() => { godMode = true; if (pvp && pvp.coop){ pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; drukteZet('uit'); } });
  await (DEEL === 'beeld' ? beeld(p) : regels(p));
  await b.close(); srv.close(); if (mis) console.log(mis + ' keer mis'); process.exit(mis ? 1 : 0);
});

async function regels(p){
  const uit = await p.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    const sc = nowScale(), a = CHAR_H * sc, R = [], zegT = (g, w) => R.push([g, w]), G = KOE.plek.raid.filter(P => P.leden), klank = [];
    koeKlink = k => klank.push(k); const plan0 = koePlan; koePlan = () => [];
    const zet = (P, dx) => { koeS = null; world = koeMid(P) + dx * a; ph = terrainH(world); onGround = true; amirRenStand = 0; atkFrame = swFrame = -1; thr = null;
      koeStap(world, sc, 1 / 60); koeS.vogels = raafNieuw(P, sc); koeS.plan = [P]; klank.length = 0; return koeS.vogels; };
    const loop = (n, f) => { for (let i = 0; i < n; i++){ koeStap(world, sc, 1 / 60); if (f) f(i); } };
    for (const P of G){
      const naam = P.leden.length + ' op ' + P.x; let V = zet(P, 1); const sets = new Set(); amirRenStand = 2;
      loop(60 * 90, () => V.forEach(B => sets.add(B.set))); zegT(koeS.vogels.length === P.leden.length && V.every(B => B.fase === 'rust'), naam + ': Amir rent eronderdoor, ze blijven anderhalve minuut');
      zegT(['idle', 'poetsen', 'kra'].every(k => sets.has(k)) && klank.includes('raaf/kra'), naam + ': kijken, poetsen en kra (' + klank.length + ' keer)');
      V = zet(P, 1); const los = {}; let cam = 0, leeg = 0; atkFrame = 2; loop(1); atkFrame = -1;
      const lijst = V.slice(); zegT(lijst.every(B => B.fase === 'schrik'), naam + ': een slag vlakbij, de hele groep schrikt');
      loop(300, i => { for (const B of lijst){ if (B.fase === 'vlucht' && los[B.n] == null) los[B.n] = i / 60; } cam = Math.max(cam, lijst.filter(B => B.set === 'camera').length); if (!leeg && !koeS.vogels.length) leeg = i / 60; });
      const t = lijst.map(B => los[B.n]); zegT(t.every((x, i) => Math.abs(x - t[0] - RAAF.na[i]) < 0.04), naam + ': na elkaar los op ' + t.map(x => x.toFixed(2)).join(', '));
      zegT(cam === (CB_AAN ? 0 : 1), naam + ': ' + cam + ' naar de camera'); zegT(leeg > 0.5 && leeg < 3, naam + ': alles weg na ' + leeg.toFixed(2) + ' s');
      zegT(klank.join() === 'raaf/schrikroep,raaf/schrikroep,raaf/opvliegen' || klank.filter(k => k !== 'raaf/kra').sort().join() === 'raaf/opvliegen,raaf/schrikroep,raaf/schrikroep', naam + ': geluid ' + klank.join(', '));
      V = zet(P, 12); atkFrame = 2; loop(5); zegT(koeS.vogels.length === P.leden.length, naam + ': een slag ver weg, ze blijven');
      const v = { x: V[0].x + 3 * a, hp: 1, state: 'loop' }; snakes.push(v); atkFrame = -1; loop(15); snakes.splice(snakes.indexOf(v), 1); zegT(!koeS.vogels.length, naam + ': een vijand erbij terwijl niemand kijkt: stil weg');
    }
    koePlan = plan0; const S = { net: [] }, tel = {}; let dicht = 1e9, veel = 0;
    for (let i = 0; i < 400; i++){ const u = koePlan(S), g = u.filter(P => P.leden); veel = Math.max(veel, g.length); tel[g.length ? g[0].x : 'geen'] = (tel[g.length ? g[0].x : 'geen'] || 0) + 1; if (u.length === 2) dicht = Math.min(dicht, Math.abs(koeMid(u[0]) - koeMid(u[1]))); }
    zegT(veel === 1 && Math.abs(tel['-2480'] - 200) < 3 && Math.abs(tel['-6060'] - 100) < 3 && Math.abs(tel.geen - 100) < 3 && dicht > KOE.uitElkaar, '400 rondes: ' + JSON.stringify(tel) + ', hooguit een groepje, de witte vogel minstens ' + dicht + ' px verder');
    mpcVersieZet('donker'); koeS.vogels = raafNieuw(G[0], sc); koeStap(world, sc, 1 / 60); zegT(!koeS.vogels.length, 'nacht: geen raven');
    return R;
  });
  for (const [g, w] of uit) zeg(g, w);
}

async function beeld(p){
  fs.mkdirSync(UIT, { recursive: true });
  // de klok in eigen hand: elke stap 1/60 s
  await p.evaluate(k => { const P = window.__P = KOE.plek[k === 'kofara' || k === 'toren' ? 'kofara' : 'raid'].filter(o => o.leden)[k === 'poort' ? 1 : 0]; koePlan = () => [P]; koeS = null; if (k === 'kofara' || k === 'toren') koeKofara(nowScale()); world = P.x + (k === 'poort' ? -250 : 260); ph = terrainH(world); if (k === 'poort'){ ph = 0; world = P.x + 700; } }, KAART);
  await p.waitForTimeout(1500); zeg(await p.evaluate(() => koeS && koeS.vogels.length === __P.leden.length), 'de groep zit er vanzelf');
  await p.evaluate(() => { let nu = performance.now(), cb = []; performance.now = () => nu; window.requestAnimationFrame = f => { cb.push(f); return cb.length; };
    window.__stap = n => { for (let k = 0; k < n; k++){ nu += 1000 / 60; const l = cb; cb = []; l.forEach(f => f(nu)); } }; });
  await p.waitForTimeout(300);
  const foto = async n => p.screenshot({ path: path.join(UIT, KAART + '_' + n + '.png') });
  await p.evaluate(() => __stap(2)); await foto('0_zit'); await p.evaluate(() => raafSchrik(koeS, __P));
  for (const [n, st] of [['1_schrik', 20], ['2_los', 16], ['3_vlucht', 15], ['4_weg', 15]]){ await p.evaluate(s => __stap(s), st); await foto(n); }
}
