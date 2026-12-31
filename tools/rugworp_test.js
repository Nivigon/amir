// Proefrit voor de speer in de rug (RUGW): in solo Survival gooit Amir echt op een elite-garde, van voren (1 schade, geen getal) en in
// zijn rug (1,5 met het getal). Daarna per soort vijand een treffer in de rug en een van voren, en Reinier (2 in zijn rug, 2,5 bij het trekken).
// node tools/rugworp_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), shots = process.argv[2] || null;
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => {
  if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); })).listen(0, async () => {
  const eigen = 'http://127.0.0.1:' + srv.address().port, browser = await chromium.launch({ args: ['--mute-audio'] });
  const c = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' }), page = await c.newPage(), fouten = new Set(); let fout = 0;
  await c.route(u => !u.href.startsWith(eigen), r => r.abort());
  page.on('pageerror', e => fouten.add('fout: ' + e.message + (e.stack || '').split('\n')[1]));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) fouten.add('console: ' + m.text()); });   // een fout in de lus vangt het spel zelf op
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  const schiet = async naam => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, naam + '.png') }); } };
  const tot = (f, a, ms = 20000) => page.waitForFunction(f, a, { timeout: ms, polling: 16 }).then(() => true, () => false);
  await page.goto(eigen + '/index.html'); await page.waitForFunction(() => typeof mpcMaak !== 'undefined' && typeof RUGW !== 'undefined'); await page.waitForTimeout(1200);
  await page.evaluate(() => { localStorage.setItem(TLOG.rolKey, 'designer'); mpSoloOpen(); mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = 'dye'; }); mpWapenZet('speer'); });
  await page.waitForTimeout(300); await page.evaluate(() => mpStart());
  ok('solo Survival start', await tot(() => pvp && pvp.coop && running && !laadWacht, null, 150000)); await page.waitForTimeout(800);
  await page.evaluate(() => { godMode = true; mpcMaak({ k: 'bandiet', hard: true }, playerX() - 900, 1, 0); reiLaad(); nanLaadAlles(); });
  ok('Reinier en N\'dondo geladen', await tot(() => REI_DATA && nanData, null, 60000)); await page.waitForTimeout(2500);

  // een echte worp op een elite die stilstaat
  await page.evaluate(() => { window.__upd = updateBandieten; updateBandieten = () => {}; });
  for (const rug of [false, true]){
    await page.waitForTimeout(700);
    await page.evaluate(rug => { const C = pvp.coop, A = islotA(); C.fase = 'wacht'; C.klok = 9999; for (const l of MPC_LIJSTEN) l.l().length = 0;
      mpcSperenTerug(); world = -300; facing = -1; hitstop = 0; schadeGetallen.length = 0; window.__max = 0; window.__k = 0;
      const b = [].concat(mpcMaak({ k: 'bandiet', hard: true }, playerX() - 3.5 * A, 1, 0))[0]; window.__b = b;
      clearInterval(window.__i); window.__i = setInterval(() => { if (b.hp === 5){ b.rust = 99; b.face = rug ? -1 : 1; } if (schadeGetallen.length) window.__k = schadeGetallen[0].k; }, 4);
      thr = null; atkFrame = -1; jav = null; spear = spearFound = true; }, rug);
    await tot(() => canThrow(), null, 8000); await page.evaluate(() => thrPress()); await page.waitForTimeout(450); await page.evaluate(() => thrRelease());
    const raak = await tot(() => window.__b.hp < 5, null, 6000); await page.waitForTimeout(120); await schiet(rug ? 'bandiet_rug' : 'bandiet_voor');
    const u = await page.evaluate(() => ({ hp: window.__b.hp, k: window.__k }));
    ok(rug ? 'worp in de rug: 1,5 schade met het getal' : 'worp van voren: 1 schade, geen getal', raak && u.hp === (rug ? 3.5 : 4) && u.k === (rug ? 1.5 : 0), u);
  }
  await page.evaluate(() => { clearInterval(window.__i); updateBandieten = window.__upd; });

  // elke soort, zonder vlucht: de speer raakte hem net (javHitEnemy), met de kant waar hij heen vloog
  const soort = (naam, rug) => page.evaluate(([naam, rug]) => {
    for (const l of MPC_LIJSTEN) l.l().length = 0; schadeGetallen.length = 0;
    const x = playerX() - 500;
    const M = { hyena: () => mpcMaak({ k: 'hyena' }, x, 1, 0)[0], bandiet: () => mpcMaak({ k: 'bandiet' }, x, 1, 0), kooiman: () => { const k = mpcMaak({ k: 'kooiman' }, x, 1, 0); k.kapot = false; k.kooiWeg = true; return k; },
      kruisboog: () => mpcMaak({ k: 'kruisboog' }, x, 1, 0), schildman: () => mpcMaak({ k: 'schildman', hard: true }, x, 1, 0), nando: () => mpcMaak({ k: 'nando' }, x, 1, 0), reinier: () => mpcMaak({ k: 'reinier' }, x, 1, 0), brinta: () => { const m = makeBrinta(x, 1); m.base = 0; reinieren.push(m); return m; } };
    const H = { hyena: hitHyena, bandiet: hitBandiet, kooiman: hitKooiman, kruisboog: hitKruisboog, schildman: hitSchildman, nando: hitNando, reinier: hitReinier, brinta: hitReinier };
    const s = M[naam](), veld = naam === 'schildman' ? 'schild' : 'hp'; s.face = rug ? -1 : 1; s.inv = 0;
    if (naam !== 'schildman') s.hp = 9; if (naam === 'kooiman') window.kooiRaakbaar = () => true; if (naam === 'nando') window.ndoGemist = () => false; if (naam === 'reinier') s.st = 'klaar';
    const v = s[veld]; jav = { x: s.x, h: 150, vx: -900, vh: 0, dir: -1, state: 'vlucht', sa: Math.PI, t: 0, wob: 0, sag: 0, hit: false, blauw: false };
    javHitEnemy(); H[naam](s, 'worp'); const eerste = v - s[veld];
    const g = schadeGetallen.map(q => q.k); s.inv = 0; const rest = rugTref;
    worpTref = false; rugTref = 0; jav = null; spearFound = spear = true;
    return { af: eerste, g, rest };
  }, [naam, rug]);
  for (const naam of ['hyena', 'bandiet', 'kooiman', 'kruisboog', 'schildman', 'nando', 'reinier', 'brinta']){
    const v = await soort(naam, false), r = await soort(naam, true), verschil = r.af - v.af, wil = { schildman: 1, reinier: 1 }[naam] || 0.5;
    ok(naam + ': in de rug meer dan van voren, met getal', v.af > 0 && !v.g.length && Math.abs(verschil - wil) < 1e-9 && r.g.length === 1 && r.g[0] === (naam === 'schildman' ? 1.5 : v.af + wil), { voor: v, rug: r });
  }
  // een steek erna erft niets
  const na = await page.evaluate(() => { for (const l of MPC_LIJSTEN) l.l().length = 0; const b = mpcMaak({ k: 'bandiet' }, playerX() - 200, 1, 0); b.face = -1; b.hp = 9; schadeGetallen.length = 0; hitBandiet(b); return { hp: b.hp, n: schadeGetallen.length }; });
  ok('een steek in de rug blijft gewoon', na.hp === 8 && na.n === 0, na);
  // Reinier, het trekken
  {
    await page.evaluate(() => { for (const l of MPC_LIJSTEN) l.l().length = 0; const s = mpcMaak({ k: 'reinier' }, playerX() - 260, 1, 0); s.hp = 14; s.face = -1; s.speerIn = { achter: true, blauw: false, t: 0, zelf: 9, van: 0 }; schadeGetallen.length = 0; window.__r = s; });
    await page.waitForTimeout(300);
    const t = await page.evaluate(() => { const s = window.__r, v = s.hp; schadeGetallen.length = 0; reiSpeerTrekKlaar(s); return { af: v - s.hp, g: schadeGetallen.map(q => q.k) }; });
    await page.waitForTimeout(250); await schiet('reinier_trek');
    ok('de speer uit Reiniers rug: 2,5 met het getal', t.af === 2.5 && t.g[0] === 2.5, t);
  }
  ok('geen fouten of 404', !fouten.size, [...fouten].slice(0, 6));
  await browser.close(); srv.close(); console.log(fout ? fout + ' mis' : 'alles goed'); process.exit(fout ? 1 : 0);
});
