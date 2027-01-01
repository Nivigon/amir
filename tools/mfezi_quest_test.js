// De quest van Bibi Shani (SLQ) alleen in Survival: de instelling in de lobby, de knikkerzak, aannemen, Mfezi bovenop de ronde, tand en klier,
// inleveren, de keuze bij Jeradi en terug na een refresh. Samen: node tools/mptest.js --slang --cb --spelers 2 --vuur gast [--kaart raid|dye].
// node tools/mfezi_quest_test.js [map voor de afdrukken] [--kaart dye|ishmul|raid|heist|toren]   (ongeveer een minuut)
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const args = process.argv.slice(2), ki = args.indexOf('--kaart'), kaart = ki >= 0 ? args.splice(ki, 2)[1] : 'dye', shots = args[0] || null, ROOT = path.resolve(__dirname, '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); }))
.listen(0, async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = []; p.on('pageerror', e => fouten.push(e.message)); p.on('console', m => { if (m.type() === 'error' && /Error/.test(m.text())) fouten.push(m.text().slice(0, 300)); }); p.on('response', r => { if (r.status() === 404) fouten.push('404 ' + r.url()); });
  let goed = true; const kijk = (ok, w, x) => { if (!ok) goed = false; console.log((ok ? 'OK   ' : 'FOUT ') + w + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
  const ev = (f, a) => p.evaluate(f, a), wacht = ms => p.waitForTimeout(ms), tot = (f, ms = 20000) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
  const schiet = async n => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await p.screenshot({ path: path.join(shots, 'sq_' + n + '.png') }); } };
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'commit' });
  await p.waitForFunction(() => document.readyState !== 'loading' && typeof slqAan === 'function' && typeof mpStart === 'function', null, { timeout: 90000 }); await wacht(1000);
  await ev(() => { mpSoloOpen(); }); await tot(() => pvp && pvp.inst, 8000);
  let r = await ev(() => [pvp.inst.coop.slqVaak, MP_COOP_RIJEN.find(q => q.k === 'slqVaak').keus.map(q => q[1]), MP_BLOKKEN.find(q => q.id === 'winkel').sam(pvp.inst.coop)]); kijk(r[0] === 0 && r[1].length === 4 && /Mfezi/.test(r[2]), 'de lobby: eens in de 8 winkels, vier standen', r);
  await ev(k => { mpWijzig(() => { pvp.inst.kaart = k; }); Object.assign(pvp.inst.coop, { winkelEerst: false, goud0: 50, kivuli: 0, jerVaak: 3, winkelNa: 3, slqVaak: 2, arena: false }); mpStart(); }, kaart);
  await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 120000 }); await ev(() => { godMode = true; pvp.coop.fase = 'proef'; window.__straat = world; });
  r = await ev(() => { const C = pvp.coop, v = pvp.regels.coop, n = k => { v.slqVaak = k; C.zakken = {}; let t = 0; for (let i = 0; i < 24; i++){ C.slqBod = C.slqOp = false; slqShani('proef', 'wc:' + i); if (C.slqOp) t++; } return t; }; const o = [n(0), n(1), n(2), n(3)]; C.slqOp = C.slqBod = false; C.slqMij = null; delete qst.mfezi; v.slqVaak = 2; return o; });
  kijk(r.join() === '3,6,24,0', 'de knikkerzak: 24 winkels geven 3, 6, 24 en 0 keer de slang', r);
  const winkel = async () => { await ev(() => { const C = pvp.coop; C.rij = []; for (const q of MPC_LIJSTEN) mpcZet(q, []); C.fase = 'naarWinkel'; C.klok = 0; }); return tot(() => pvp.coop.inWinkel); };
  const naarShani = async () => { const zet = () => ev(() => { stadTrapFade = null; world = shani.x + 30; ph = shani.h; onGround = true; jump = null; }); await zet(); await wacht(250); if (await ev(() => !shaniKanPraten())){ await ev(() => eDruk()); await wacht(2200); await zet(); await wacht(250); } };
  kijk(await winkel(), 'de winkel is open'); kijk(await tot(() => shani.plek && qstTeken('shani') === '!'), 'Bibi Shani heeft een gouden !');
  await naarShani(); await schiet('shani'); await ev(() => eDruk()); await wacht(300); await ev(() => { if (praatKeusAan) praatKies(0); }); await wacht(900); await schiet('aanbod');
  kijk(await ev(() => !!qv && qv.k === 'mfezi' && !qv.af), 'E: het venster van de quest'); await p.keyboard.press('e'); await wacht(300);
  kijk(await ev(() => qst.mfezi && qst.mfezi.fase === 'bezig' && pvp.coop.slq.st === 'wacht'), 'aangenomen');
  r = await ev(() => { mpTerugBewaar(); const st = slqBewaar(), H = { st: 'er' }; slqZet(null); slqHerstel(st, H); return [st, qst.mfezi.fase]; }); kijk(r[0].f === 'bezig' && r[1] === 'bezig', 'terug na een refresh: de quest loopt nog', r);
  await ev(() => { pvpZend({ t: 'winkelUit' }); mpcWinkelUit(); stadTrapFade = null; if (binnenBij(world) || wcNu()) world = window.__straat; ph = terrainH(world); onGround = true; jump = null; const C = pvp.coop; C.ronde = C.slq.n - 1; C.fase = 'wacht'; C.klok = 0.05; });
  r = await p.waitForFunction(() => pvp.coop.fase === 'golf' && pvp.coop.tal + 1 === pvp.coop.rij.length + mpcLevend().n + 0 || pvp.coop.rij.some(q => q.k === 'mfezi') || reinieren.some(s => s.br === 'mfezi'), null, { timeout: 15000 }).then(() => true, () => false); kijk(r, 'Mfezi zit in de ronde');
  await ev(() => { const C = pvp.coop; C.rij = C.rij.filter(q => q.k === 'mfezi'); C.spawnKlok = 0; if (typeof kv !== 'undefined' && kv) kv.alarm = true; }); kijk(await tot(() => reinieren.some(s => s.br === 'mfezi')), 'haar kruik staat op straat', await ev(() => reinieren.map(s => [s.doe, Math.round((s.x - world) / reinaA() * 10) / 10])));
  await ev(() => { for (const q of MPC_LIJSTEN) if (!q.los) mpcZet(q, q.l().filter(o => o.br === 'mfezi')); window.T = {}; window._t = setInterval(() => { const s = reinieren.find(s => s.br === 'mfezi'); if (s) T[s.doe] = (T[s.doe] || 0) + 1; }, 50); });
  if (shots){ await ev(() => { const s = reinieren.find(s => s.br === 'mfezi'); world = s.x + 2.6 * reinaA(); ph = terrainH(world); facing = -1; }); await wacht(2500); await schiet('gevecht'); }
  // blijf weg bij haar kruik: dan komt ze zelf
  r = await ev(() => { const s = makeMfeziElite(world - 9 * reinaA(), 1); s.klok = SLQ.potWacht + 1; const l = reinieren; mfeStap(s, 0.016, performance.now() / 1000); return s.doe; }).catch(e => String(e)); kijk(r === 'onder', 'niemand bij haar kruik: ze komt onder de straat door', r);
  r = await ev(async () => { const s = reinieren.find(s => s.br === 'mfezi'); let n = 0; while (!s.geteld && n++ < 500){ if (Math.abs(s.x - world) > 4 * reinaA()) { world = s.x + 2.5 * reinaA(); ph = terrainH(world); } if (!['kruik', 'pot', 'potSchud', 'duik', 'onder', 'bol', 'op', 'weg', 'gewonnen'].includes(s.doe)){ s.inv = 0; hitReinier(s); } await new Promise(r => setTimeout(r, 50)); } return [!!s.geteld, s.doe, s.hp, T]; });
  if (!r[0]) console.log(JSON.stringify(await ev(() => { const s = reinieren.find(s => s.br === 'mfezi'); return { dood: dead, leven: lives, pauze: paused, loopt: running, s: s && [s.anim, s.fr, s.t, s.klok, s.klaar, s.st], alleen: reinieren.length, k: [performance.now(), last], world, ph, t: terrainH(world), A: reinaA(), veld: slqVeld(), x: s && s.x, vlak: [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6].map(v => slqVlak(world + v * reinaA())), bin: !!binnenBij(world) }; })));
  kijk(r[0], 'Mfezi is verslagen', r); const torch = await ev(() => kalAan()); kijk(await tot(() => losTassen.some(t => t.id === SLQ.id), 4000), 'haar tand ligt er'); kijk(await ev(() => losTassen.some(t => t.d.ding === 'gifklier')) === torch, 'de klier alleen met Torch', torch);
  await ev(() => { const t = losTassen.find(t => t.id === SLQ.id); world = t.x + 60; ph = t.h; onGround = true; }); await wacht(400); await schiet('tand');
  await ev(() => { const t = losTassen.find(t => t.id === SLQ.id); world = t.x; eDruk(); }); kijk(await tot(() => qst.mfezi.stap === 2, 3000), 'de tand opgepakt met E');
  await ev(() => { pvp.regels.coop.jerVaak = 3; slqKlierKrijg('gifklier'); }); await wacht(300); await ev(() => { if (!invUIAan) invUIOpen(); }); await wacht(400); await schiet('tas'); await ev(() => { if (invUIAan) invUIDicht(); });
  kijk(await winkel(), 'de winkel weer open'); kijk(await tot(() => shani.plek && qstTeken('shani') === '?'), 'Bibi Shani heeft een gouden ?');
  await naarShani(); await ev(() => qvOpen('mfezi')); await wacht(900); await schiet('inleveren'); const g0 = await ev(() => pvp.coop.goud); await p.keyboard.press('e'); await wacht(300);
  r = await ev(g => [qst.mfezi.fase, pvp.coop.goud - g, islotTas.kalBeter, islotTas.tgZwart, !!pvp.coop.slq], g0); kijk(r[0] === 'gedaan' && r[1] === 25 && r[2] && r[3] && !r[4], 'ingeleverd: 25 goud, Better Gourd en Nightfang Antidote', r);
  r = await ev(() => { const o = kalAan; kalAan = () => true; const v = [slqKlierMoet(), slqKlierKan()]; kal.n = 1; kal.b = 0; slqKlierGeef(); v.push(kal.n === kalMax() && kal.b === kal.n, buitHeb('gifklier')); kalAan = o; return v; }); kijk(r.join() === 'true,true,true,false', 'Jeradi: de klier wordt olie', r);
  if (fouten.length) goed = false; console.log(fouten.length ? 'fouten: ' + [...new Set(fouten)].join(' | ') : 'geen fouten'); console.log(goed ? 'ALLES GOED' : 'NIET GOED');
  await b.close(); srv.close(); process.exit(goed ? 0 : 1);
});
