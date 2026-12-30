// Het draagscherm (EQ) in het hele spel: Survival met speer, stokken en vuur, de Gris-gris uit de winkel in een trinketvak, en gewone levels (The Back Streets zit in invles_test.js).
// node tools/equip_overal_test.js [speer|stok|vuur|levels] [uitmap] [breed hoog] [klein]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), [DEEL, UIT, BR, HO, SET] = process.argv.slice(2);
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
let mis = 0; const meld = (ok, t, i) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t + (i === undefined ? '' : '  ' + JSON.stringify(i))); };
if (UIT) fs.mkdirSync(UIT, { recursive: true });
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: +BR || 1280, height: +HO || 720 } });
  p.setDefaultTimeout(100000); p.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message)); p.on('response', r => { if (r.status() === 404 && !(SET && r.url().includes('/klein/'))) meld(false, '404 ' + r.url()); });
  await p.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // nooit een regel naar de echte testlog
  await p.addInitScript(s => { localStorage.setItem('amir.testrol', 'designer'); if (s) localStorage.setItem('amir.beeld', s); }, SET);
  const url = 'http://127.0.0.1:' + srv.address().port + '/index.html', foto = async (n, ms = 900) => { if (UIT){ await p.waitForTimeout(ms); await p.screenshot({ path: path.join(UIT, n + '.png') }); } };
  const amir = () => p.waitForFunction(() => { const c = document.getElementById('eqcv'); if (!c || !c.width) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 400) if (d[i]) return true; return false; }, null, { timeout: 20000 }).then(() => true, () => false);
  const past = () => p.evaluate(() => { const q = document.querySelector('.invscherm').getBoundingClientRect(); return q.left >= 0 && q.top >= 0 && q.right <= innerWidth && q.bottom <= innerHeight; });
  for (const w of ['speer', 'stok', 'vuur']) if (!DEEL || DEEL === w){
    console.log('--- Survival, ' + w); await p.goto(url); await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await p.evaluate(() => tlogZet(TLOG.rolKey, 'designer')); await p.reload(); await p.waitForFunction(() => typeof mpSoloOpen === 'function'); await p.waitForTimeout(1000);
    await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(300); await p.evaluate(() => mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = 'raid'; }));
    await p.evaluate(w => { const e = document.getElementById({ speer: 'mpwpspeer', stok: 'mpwpstok', vuur: 'mpwpvuur' }[w]); if (!e) throw new Error('geen wapenknop: ' + [...document.querySelectorAll('[id^=mpwp]')].map(e => e.id)); e.click(); }, w); await p.waitForTimeout(400);
    await p.evaluate(() => mpStart()); await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht, null, { timeout: 100000 }); await p.waitForTimeout(800);
    await p.evaluate(() => { const C = pvp.coop; for (const q of MPC_LIJSTEN) q.l().length = 0; C.rij = []; C.spawnKlok = 1e9; C.goud = 900; invuln = 99; });
    meld(await p.evaluate(() => grisGrisKans() === 0 && !trkOm('grisgris')), 'zonder Gris-gris: geen kans, leeg vak');
    await p.evaluate(() => { const C = pvp.coop, Q = MPC_WINKEL.find(q => q.k === 'amulet'); C.inWinkel = true; mpcWinkelKoop(Q); }); meld(await p.evaluate(() => trkStand().aan[0] === 'grisgris' && grisGrisKans() === GRISGRIS.kans[1]), 'gekocht: hij zit om en werkt');
    await p.evaluate(() => { mpcUndo(); }); meld(await p.evaluate(() => !trkOm('grisgris') && grisGrisKans() === 0), 'Undo: het vak is weer leeg');
    await p.evaluate(() => { const Q = MPC_WINKEL.find(q => q.k === 'amulet'); mpcWinkelKoop(Q); mpcWinkelKoop(Q); mpKoop().tas = 3; pvp.coop.inWinkel = false; wardGevonden('slang'); ringKrijg('ijzer'); hppotionCarry = 1; invHud(); }); meld(await p.evaluate(() => grisGrisKans() === GRISGRIS.kans[2]), 'trap 2 werkt ook');
    await p.evaluate(() => { if (winkelUIAan) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); }); await p.waitForTimeout(300); await p.evaluate(() => { if (!invUIAan) invUIOpen(); });
    meld(await p.evaluate(() => invUIAan && invUIEl.classList.contains('eq') && document.querySelector('.invpaneel').offsetParent === null), 'I opent het draagscherm'); meld(await amir(), 'Amir staat op het doek', await p.evaluate(() => [eqClan(), eqOutfit()])); await foto('survival_' + w);
    meld(await p.evaluate(() => { eqKlik('trk0'); document.getElementById('invgebruik').click(); return !trkOm('grisgris') && grisGrisKans() === 0 && invLijst().includes('trk_grisgris'); }), 'Take off: hij ligt in de tas en werkt niet');
    meld(await p.evaluate(() => { invKeus = invLijst().indexOf('trk_grisgris'); invUIToon(); document.getElementById('invgebruik').click(); return trkOm('grisgris') && grisGrisKans() === GRISGRIS.kans[2]; }), 'Equip: hij werkt weer');
    meld(await p.evaluate(() => { invKeus = invLijst().findIndex(k => k.startsWith('ward_')); invUIToon(); document.getElementById('invgebruik').click(); return !!wardNu(); }), 'de Serpent Ward om'); meld(await p.evaluate(() => { invKeus = invLijst().indexOf('ring_ijzer'); invUIToon(); document.getElementById('invgebruik').click(); return ringOm('ijzer'); }), 'de Iron Ring om'); await foto('survival_' + w + '_om');
    meld(await past(), 'het past op het scherm'); await p.evaluate(() => invUIDicht()); await p.waitForTimeout(200); meld(await p.evaluate(() => !invUIAan && running && !paused), 'dicht, en het spel loopt');
  }
  if (!DEEL || DEEL === 'levels'){
    await p.goto(url); await p.waitForFunction(() => typeof setLevel === 'function' && typeof TEST_120 !== 'undefined'); await p.waitForTimeout(800);
    for (const n of ['TUT_LEVELS', 'STOK_LEVELS', 'STAD_LEVELS', 'JOY_LEVELS', 'TEST_120']){
      const ok = await p.evaluate(n => { const Q = { TUT_LEVELS, STOK_LEVELS, STAD_LEVELS, JOY_LEVELS, TEST_120: TEST_LEVELS }[n], j = n === 'TEST_120' ? Q.indexOf(TEST_120) : 0; setLevel(j, Q); duoKeuzeDoor = true; beginPlay('normal'); return level.name; }, n);
      await p.waitForFunction(() => running && !laadWacht); await p.waitForTimeout(800); await p.evaluate(() => { if (duoKeuzeOpen()) duoKeuzeStart(); invuln = 99; invUIOpen(); });
      const open = await p.evaluate(() => invUIAan); if (!open){ console.log('     ' + ok + ': hier is de tas op slot'); continue; }
      meld(await p.evaluate(() => invUIEl.classList.contains('eq')) && await amir(), ok + ': het draagscherm met Amir', await p.evaluate(() => [eqClan(), eqOutfit(), invMax()])); await foto('level_' + n); meld(await past(), 'het past op het scherm'); await p.evaluate(() => invUIDicht());
    }
  }
  console.log(mis ? mis + ' FOUT' : 'alles goed'); await b.close(); srv.close(); process.exit(mis ? 1 : 0);
});
