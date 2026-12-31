// Het vuur van de backjump gaat voor kramen en luifels langs (VS_DOOR), en blijft op een galerij of balkon liggen: in Kofara en The Raid (Survival) en The Clay City 1 springt Torch met
// echte toetsen naast en op een rieten dak, een luifelkraam, een schuine springdoek en de galerij. Het vuur hoort op de straat te liggen, even breed, behalve als hij op de galerij of een balkon staat.
// node tools/vuurdak_test.js [map met schermbeelden] [--deel muurtje|kofara|raid|ishmul|klei]      Exitcode 1 bij een misser
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), DEEL = (process.argv.includes('--deel') && process.argv[process.argv.indexOf('--deel') + 1]) || 'alles', map = (process.argv[2] || '--').startsWith('--') ? null : process.argv[2], doet = d => DEEL === 'alles' || DEEL === d;
if (map) fs.mkdirSync(map, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
let mis = 0; const meld = (ok, t, wat) => { if (!ok) mis++; console.log((ok ? 'OK    ' : 'FOUT  ') + t + (wat === undefined ? '' : '  ' + JSON.stringify(wat))); };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }), eigen = 'http://127.0.0.1:' + srv.address().port;
  p.setDefaultTimeout(180000);
  p.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message)); p.on('response', r => { if (r.status() === 404) meld(false, '404 ' + r.url()); });
  await p.route(u => !u.href.startsWith(eigen), r => r.abort());   // nooit een regel naar de echte testlog
  await p.goto(eigen + '/index.html'); await p.waitForFunction(() => typeof kleiCoopStart === 'function' && typeof VUUR_BASIS !== 'undefined'); await p.waitForTimeout(1000);
  await p.evaluate(() => {
    tlogZet(TLOG.rolKey, 'designer');
    const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true }));
    const tot = async (f, s = 15) => { const t = performance.now(); while (!f() && performance.now() - t < s * 1000){ invuln = 9; await raf(); } return !!f(); };
    const vind = soort => { const uit = [], oud = world; for (let x = 2000; x > -12000; x -= 1500){ world = x; for (const q of platsNear(nowScale())) if ((soort === 'doek' ? q.veer && Number.isInteger(q.kraam) : soort === 'strak' ? !!q.springdoek : soort === 'fontein' ? q.water === 'fontein' : q.stad === soort) && !uit.some(z => Math.abs(z.left - q.left) < 5)) uit.push(q); } world = oud; return uit[0] || null; };
    // plek: 'naast' (af Amir voor de rand), 'op' (het midden) of een wereld-x; hoog: op welk deel van de sprong hij F drukt (Amir boven de vloer)
    const sprong = async ({ soort, plek, af = 0.6, kant = -1, hoog = 1.2, x }) => {
      const A = islotA(), q = soort && vind(soort), onder = plek === 'op' ? null : 0;
      if (soort && !q) return { geen: true };
      if (pvp.coop){ pvp.coop.fase = 'wacht'; pvp.coop.klok = 1e9; } for (const q of level.spawns) q.used = true; for (const l of MPC_LIJSTEN) l.l().length = 0; godMode = true;
      await tot(() => !vsVast() && !rol); vsReset(); vsKool.length = 0; jump = null;
      world = plek === 'op' ? q.x : plek === 'onder' ? (kant < 0 ? q.right - 0.5 * A : q.left + 0.5 * A) : q ? (kant < 0 ? q.right + af * A : q.left - af * A) : x; world -= playerX() - world; ph = onder === null ? q.topH + 4 : terrainH(world); pvh = 0; facing = kant;
      const vloer = ph; vsLading = vsPunMax();
      if (plek === 'op') await tot(() => onGround || ph < q.topH - 40, 3); else for (let i = 0; i < 5; i++) await raf();
      const x0 = world, h0 = ph; facing = kant; keys['ArrowUp'] = false; d('keydown', 'ArrowUp');
      const hoogte = await tot(() => jump && jump.phase === 'air' && (ph - h0 >= hoog * CHAR_H || pvh < 0), 5); world = x0; facing = kant; const ph1 = ph; d('keydown', 'f'); await raf(); d('keyup', 'f'); d('keyup', 'ArrowUp');
      await tot(() => vsKool.length, 2); await tot(() => vsKool.length && vsKool.every(p => p.t > 0.3), 3); paused = true;
      const L = vsKool, straat = plek === 'op' ? terrainH(x0) : vloer;
      return { n: L.length, sprong: +((ph1 - h0) / CHAR_H).toFixed(2), h: [...new Set(L.map(p => Math.round(p.h - straat)))], dak: q ? Math.round(q.topH - straat) : 0, los: L.filter(p => Math.abs(p.h - terrainH(p.x)) > 3).length, buiten: q ? L.filter(p => p.x < q.left || p.x > q.right).length : 0, schuin: q && q.schuin ? L.filter(p => Math.abs(p.h - q.schuin(p.x)) > 8).length : 0,
        breed: L.length ? +((Math.max(...L.map(p => p.tr === Infinity ? p.x : Math.min(p.tr, p.x + p.R))) - Math.min(...L.map(p => p.tl === -Infinity ? p.x : Math.max(p.tl, p.x - p.R)))) / A).toFixed(2) : 0, dakBreed: q ? +((q.right - q.left) / A).toFixed(2) : 0 };
    };
    window.T = { sprong, vind };
  });
  const doe = async (naam, o, goed) => { const q = await p.evaluate(o => window.T.sprong(o), o); if (q.geen){ meld(false, naam + ': niet gevonden'); return; }
    if (map) await p.screenshot({ path: path.join(map, naam.replace(/\W+/g, '_') + '.png') }); await p.evaluate(() => { paused = false; }); meld(goed(q), naam, q); return q; };
  const opGrond = q => q.n >= 6 && q.breed > 1.7 && q.h.every(h => Math.abs(h) < 3);
  const opTreden = q => q.n >= 6 && q.breed > 1.7 && !q.los;                    // op de grond, ook als die in treden afloopt (los: hoeveel er niet op de grond liggen)
  const opDek = q => q.n >= 4 && !q.buiten && q.dak > 100 && q.h.every(h => Math.abs(h - q.dak) < 3);   // alles op de planken, niets voorbij de rand
  const opBalkon = q => q.n >= 2 && q.dak > 100 && q.h.every(h => Math.abs(h - q.dak) < 31) && q.breed >= 0.8 * Math.min(1.96, q.dakBreed);   // smal: van rand tot rand, en door op een dak of galerij ernaast
  const klaar = ep => p.waitForFunction(ep => pvp && pvp.coop && !!pvp.coop.ep === ep && running && !laadWacht && vuurAan(), ep).then(() => p.waitForTimeout(500));
  const survival = async kaart => { await p.evaluate(() => mpSoloOpen()); await p.waitForTimeout(400); await p.evaluate(k => mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = k; }), kaart); await p.evaluate(() => { const k = document.getElementById('mpwpvuur'); if (!k.classList.contains('on')) k.click(); });
    await p.waitForFunction(() => va && va.klaar); await p.evaluate(() => mpStart()); await klaar(false); };
  const rij = async (waar, soort) => {
    const wand = await p.evaluate(s => { const q = window.T.vind(s), w = q && q.springdoek; return w ? (w.wand === 'l' ? 1 : -1) : 0; }, soort);   // een luifel aan een muur: alleen van de straatkant
    for (const kant of wand ? [wand] : [-1, 1]) await doe(waar + ' ' + soort + ' naast ' + (kant < 0 ? 'links' : 'rechts'), { soort, plek: 'naast', kant }, soort === 'fontein' ? opTreden : opGrond);
    if (soort === 'galerij' || soort === 'balkon') for (const kant of [-1, 1]) await doe(waar + ' ' + soort + ' erop ' + (kant < 0 ? 'links' : 'rechts'), { soort, plek: 'op', kant, hoog: 0.4 }, soort === 'balkon' ? opBalkon : opDek);
    else await doe(waar + ' ' + soort + ' erop', { soort, plek: 'op', hoog: 0.4 }, soort === 'fontein' ? opTreden : opGrond);
  };
  // de leemmuurtjes van Ember Road 6 (vsMuurtjes): het vuur komt alleen waar de straal vanuit zijn mond bij kan
  if (doet('muurtje')){
    await p.evaluate(() => { duoKeuze.wapenGloed = 'vuur'; kleiCoopStart(5, 'e'); });
    await p.waitForFunction(() => pvp && pvp.coop && running && !laadWacht && vuurAan() && level.name.includes('The Low Walls') && va && va.klaar && vfKan('straal')); await p.waitForTimeout(500);
    const muur = o => p.evaluate(async ({ af, hoog, op, kant = -1, foto }) => {
      const raf = () => new Promise(requestAnimationFrame), d = (t, key) => window.dispatchEvent(new KeyboardEvent(t, { key, bubbles: true })), A = islotA(), t = level.terraces[0];
      const tot = async (f, s = 4) => { const t0 = performance.now(); while (!f() && performance.now() - t0 < s * 1000){ invuln = 9; await raf(); } return !!f(); };
      paused = false; pvp.coop.klok = 1e9; for (const q of level.spawns) q.used = true; if (level.hinder) level.hinder.length = 0; hinderUit(); for (const l of MPC_LIJSTEN) l.l().length = 0; godMode = true;
      await tot(() => !vsVast() && !rol); vsReset(); vsKool.length = 0; jump = null; vsLading = vsPunMax();
      const voor = kant < 0 ? t.r : t.l, zet = () => { world += (op ? (t.l + t.r) / 2 : voor - kant * af * A) - playerX(); }; zet(); ph = op ? t.h : 0; pvh = 0; onGround = true; facing = kant; for (let i = 0; i < 40; i++) await raf();
      zet(); const h0 = ph; facing = kant; d('keydown', 'ArrowUp'); await tot(() => jump && jump.phase === 'air' && (ph - h0 >= hoog * CHAR_H || pvh < 0)); zet(); facing = kant; const ph1 = ph; d('keydown', 'f'); await raf(); d('keyup', 'f'); d('keyup', 'ArrowUp');
      let klets = 0; await tot(() => { if (vsTerug && vsTerug.klets) klets++; return !vsTerug || vsTerug.t > 0.16; }, 2);
      if (foto){ paused = true; return { klets }; }
      await tot(() => { if (vsTerug && vsTerug.klets) klets++; return vsKool.length && vsKool.every(p => p.t > 0.3); }, 3); paused = true;
      const ver = q => +((q - voor) * kant / A).toFixed(2), dik = (t.r - t.l) / A, L = vsKool.map(p => [ver(p.x), Math.round(p.h)]).sort((a, b) => a[0] - b[0]), achter = L.filter(q => q[0] > dik), strook = vsKool.filter(p => p.strook).map(p => [ver(p.x + p.strook.dx - kant * p.strook.b / 2), ver(p.x + p.strook.dx + kant * p.strook.b / 2)]);
      return { sprong: +((ph1 - h0) / CHAR_H).toFixed(2), klets, dik: +dik.toFixed(2), voor: L.filter(q => q[0] < 0).length, bovenop: L.filter(q => q[1] === t.h).length, achter: achter.length, luwte: achter.length ? +(achter[0][0] - dik).toFixed(2) : null, tot: L.length ? L[L.length - 1][0] : null, fout: L.filter(q => q[0] > dik && q[1] !== 0).length + strook.filter(q => q[0] < -0.02 && q[1] > dik).length };
    }, o);
    for (const [naam, o, goed] of [
      ['muurtje laag', { af: 0.55, hoog: 0.12 }, q => q.voor > 0 && !q.achter && !q.bovenop && q.klets > 0],
      ['muurtje hoog', { af: 0.35, hoog: 1.2 }, q => q.achter > 0 && q.luwte > 0.1 && !q.fout],
      ['muurtje hoog andere kant', { af: 0.35, hoog: 1.2, kant: 1 }, q => q.achter > 0 && q.luwte > 0.1 && !q.fout],
      ['muurtje ver weg', { af: 3.4, hoog: 1.2 }, q => q.voor >= 6 && !q.achter && !q.klets],
      ['muurtje erop', { op: true, hoog: 0.6 }, q => q.bovenop > 0 && q.achter > 0 && q.luwte > 0.1 && !q.fout] ]){
      if (map){ await muur({ ...o, foto: 1 }); await p.screenshot({ path: path.join(map, naam.replace(/\W+/g, '_') + '_straal.png') }); }
      const q = await muur(o); if (map) await p.screenshot({ path: path.join(map, naam.replace(/\W+/g, '_') + '.png') }); meld(goed(q), naam, q);
    }
    await p.evaluate(() => { paused = false; });
  }
  if (doet('kofara')){
  await survival('dye');
  console.log('      dekken ' + await p.evaluate(() => { const uit = new Set(), oud = world; for (let x = 2000; x > -12000; x -= 1500){ world = x; for (const q of platsNear(nowScale())) if (q.stad === 'balkon' || q.stad === 'galerij' || q.stad === 'dak') uit.add([q.stad, Math.round(q.left), Math.round(q.right), +q.topH.toFixed(1)].join(' ')); } world = oud; return [...uit].join(' | '); }));
  await rij('Kofara', 'riet');
  await doe('Kofara vlak', { x: -1500 }, opGrond);
  await doe('Kofara riet onder het dak', { soort: 'riet', plek: 'onder', hoog: 0.35 }, opGrond);
  await rij('Kofara', 'galerij');
  await rij('Kofara', 'balkon');
  await doe('Kofara onder de galerij', { soort: 'galerij', plek: 'onder', hoog: 0.35 }, opGrond);
  await doe('Kofara kooi erop', { soort: 'kooi', plek: 'op', hoog: 0.4 }, q => q.n >= 3 && q.h.every(h => Math.abs(h) < 3));   // vlak bij de grens
  await p.evaluate(() => { pvpStop(); }); await p.waitForTimeout(300);
  }
  if (doet('raid')){
  await survival('raid'); await rij('The Raid', 'strak');                // de schuine springdoek aan de achtermuur
  await p.evaluate(() => { pvpStop(); }); await p.waitForTimeout(300);
  }
  if (doet('ishmul')){
  await survival('ishmul'); await rij('Ishmul', 'fontein');           // de rand van een fontein: ervoorlangs, ook als hij erop staat
  await p.evaluate(() => { pvpStop(); }); await p.waitForTimeout(300);
  }
  if (doet('klei')){
  await p.evaluate(() => { duoKeuze.wapen = duoKeuze.wapenGloed = 'vuur'; kleiCoopStart(0, 'c'); }); await klaar(true);
  await rij('Clay City', 'doek');
  }
  await b.close(); srv.close(); console.log(mis ? mis + ' missers' : 'alles goed'); process.exit(mis ? 1 : 0);
});
