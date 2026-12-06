// Meet de proef van de WebGL-laag (zie notities/webgl.md): de aura en de groene rand van Kovu via Canvas 2D (de oude weg)
// tegen WebGL (GLL.kovu), in de sandbox, op dezelfde tien vijanden door elkaar (bandiet, schildbandiet, kooiman, hyena).
// Per poging: de vijanden verschijnen tegelijk om Amir heen, Kovu ontwaakt, en dan per beeld de tijd in de lus (met een
// flush van het doek, zodat het tekenen meetelt): gemiddeld, p95 en slechtste, voor de eerste seconde na het ontwaken en
// voor de seconden daarna. Als nulmeting dezelfde vijanden zonder gloed. Met --shots map ook schermafdrukken: dezelfde
// bevroren vijanden oud en nieuw naast elkaar, uitvergroot op de rand en het vuur.
// Let op: headless (en in de cloud) draait WebGL op SwiftShader, op de processor: dan meet je de verkeerde machine. Draai
// het op een laptop met --zichtbaar, dan opent een echt Chromium-venster met de grafische kaart (de renderer staat in de
// uitvoer: SwiftShader betekent geen kaart).
// node tools/kovu_webgl_meet.js [--zichtbaar] [--rondes 3] [--duur 4] [--breed 1280 --hoog 720] [--shots map] [--verlies]
//   --aantal 20: zoveel vijanden in plaats van tien (de stresstest); --geenplafond: zonder het plafond op vuur en rand
//   (KOVU_SNEL.vuurMax en randMaxN op 99), om te vergelijken
//   --verlies: test ook de terugval: de WebGL-context gaat verloren (WEBGL_lose_context), het spel moet de oude weg nemen
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const RONDES = +arg('--rondes', 3), DUUR = +arg('--duur', 4), BREED = +arg('--breed', 1280), HOOG = +arg('--hoog', 720);
const AANTAL = +arg('--aantal', 10), GEENPLAFOND = process.argv.includes('--geenplafond');
const shots = arg('--shots', null), VERLIES = process.argv.includes('--verlies'), ZICHTBAAR = process.argv.includes('--zichtbaar');
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch(ZICHTBAAR ? { headless: false, args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization'] } : {});
  const page = await browser.newPage({ viewport: { width: BREED, height: HOOG } });
  const fouten = new Set(); let fout = 0;
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') fouten.add(m.type() + ': ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof startSandbox === 'function' && typeof GLL !== 'undefined');
  if (GEENPLAFOND) await page.evaluate(() => { window.__geenPlafond = true; });
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    startSandbox(false); godMode = true; kovuUitlegGezien = true;
    if (window.__geenPlafond){ KOVU_SNEL.vuurMax = 99; KOVU_SNEL.randMaxN = 99; }
    document.getElementById('sbstokken').click(); document.getElementById('sbkovu').click();
    banLaad(); kooiLaad(); hyLoad();
    // de lus meten: de tijd in loop, met een flush van het doek (een pixel lezen wacht tot alles getekend is)
    const oud = loop;
    window.__m = { aan: false, rij: [] };
    window.loop = function(now){
      const M = window.__m, t0 = performance.now();
      oud(now);
      if (!M.aan) return;
      try { ctx.getImageData(0, 0, 1, 1); } catch (e) {}
      M.rij.push([performance.now() - t0, kovuWakker ? 1 : 0, performance.now(), M.fx, M.sync]);
      M.fx = 0; M.sync = 0;
    };
    // de tijd in de effecten zelf (alleen de buitenste aanroep telt), en bij WebGL apart het wachten op de kaart: de eerste
    // kopie van het doek per beeld (op een machine met een echte grafische kaart blijft vooral de rest over)
    window.__m.fx = 0; window.__m.sync = 0;
    let diep = 0, kopieBeeld = -1;
    for (const naam of ['kovuAuraBak', 'prooiRandBak', 'kovuBrandstof', 'kovuVoorbak', 'glKovuTeken', 'glKovuVoorbak', 'glBeurt']){
      const f = window[naam];
      window[naam] = function(){ if (diep) return f.apply(this, arguments); diep++; const t = performance.now();
        try { return f.apply(this, arguments); } finally { diep--; window.__m.fx += performance.now() - t; } };
    }
    const n = window.glNaar;
    window.glNaar = function(){ if (kopieBeeld === last) return n.apply(this, arguments); kopieBeeld = last; const t = performance.now();
      try { return n.apply(this, arguments); } finally { window.__m.sync += performance.now() - t; } };
  });
  await page.waitForFunction(() => running && !laadWacht, null, { timeout: 120000 });
  // de modus: 'oud' (Canvas 2D), 'gl' (WebGL), 'geen' (dezelfde vijanden zonder gloed)
  const modus = m => page.evaluate(m => {
    GLL.kovu = m === 'gl'; GLL.dwing = m === 'gl';   // ook in software (SwiftShader) op de kaart, anders meet hij twee keer Canvas 2D
    if (m === 'gl' && !glStart()) return 'geen webgl: ' + glMis;
    if (!window.__kv) window.__kv = { rand: KOVU_AURA.rand, sterkte: KOVU_AURA.sterkte };
    KOVU_AURA.rand = m === 'geen' ? 0 : window.__kv.rand; KOVU_AURA.sterkte = m === 'geen' ? 0 : window.__kv.sterkte;
    return 'ok';
  }, m);
  // alles leeg en verse voorraden (eerlijk: de opstartpiek telt mee), dan tien vijanden tegelijk om Amir heen
  const leeg = () => page.evaluate(() => {
    bandieten.length = 0; schildmannen.length = 0; kooimannen.length = 0; hyenas.length = 0;
    prooiRanden = new Map(); kovuBrand = new Map();
    if (gl){ for (const t of glTex.values()) gl.deleteTexture(t.tex); for (const H of glHoudingen.values()){ glDoelWeg(H.brand); glDoelWeg(H.rand); } }
    glTex = new Map(); glHoudingen = new Map();
  });
  const spawn = () => page.evaluate(N => {
    const px = playerX();
    for (let i = 0; i < N; i++){
      const side = i % 2 ? 1 : -1, x = px + side * (120 + (i >> 1) * 45), soort = (i >> 1) % 4;
      if (soort === 1){ const s = makeSchildman(x, side, 'normaal'); s.hp = s.maxHp = 9999; s.base = 0; schildmannen.push(s); }
      else if (soort === 2){ const k = makeKooiman(x, side, false, false); k.hp = k.maxHp = 9999; k.base = 0; kooimannen.push(k); }
      else if (soort === 3){ const h = makeHyena(x, side, { laughed: false, lachT: Infinity }); h.hp = h.maxHp = 9999; h.base = 0; hyenas.push(h); }
      else { const b = makeBandiet(x, side, false); b.hp = b.maxHp = 9999; b.base = 0; bandieten.push(b); }
    }
  }, AANTAL);
  const poging = async m => {
    await modus(m); await leeg();
    await page.waitForFunction(() => !kovuWakker && kovuGloeiN === 0, null, { timeout: 20000 });
    await page.waitForTimeout(500);
    await page.evaluate(() => { window.__m.rij = []; window.__m.aan = true; });
    await spawn();
    await page.waitForTimeout(DUUR * 1000);
    return page.evaluate(() => { const M = window.__m; M.aan = false; return M.rij; });
  };
  const stat = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y);
    return { n: a.length, gem: +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1), p95: +s[Math.min(s.length - 1, Math.floor(s.length * 0.95))].toFixed(1), max: +s[s.length - 1].toFixed(1) }; };
  // opwarmen: de eerste poging na het laden is te traag (sprites decoderen, shaders bouwen)
  await poging('oud'); await poging('gl');
  const uit = { oud: [[], []], gl: [[], []], geen: [[], []] }, fx = { oud: [[], []], gl: [[], []], geen: [[], []] }, sync = { oud: [[], []], gl: [[], []], geen: [[], []] };
  let info = null;
  for (let r = 0; r < RONDES; r++) for (const m of ['oud', 'gl', 'geen']){
    const rij = await poging(m);
    if (m === 'gl') info = await page.evaluate(() => { const d = gl && gl.getExtension('WEBGL_debug_renderer_info');
      return { renderer: d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : null, sprites: glTex.size, houdingen: glHoudingen.size, stukken: glStukken.size, doek: [glDoek.width, glDoek.height], mis: glMis }; });
    const w = rij.findIndex(x => x[1]), t0 = w >= 0 ? rij[w][2] : rij[0][2];
    for (const [ms, , t, f, sy] of rij) if (t >= t0){ const i = t - t0 < 1000 ? 0 : 1; uit[m][i].push(ms); fx[m][i].push(f - sy); sync[m][i].push(sy); }
  }
  console.log('ms per beeld (tijd in de lus, met flush), ' + RONDES + ' rondes, ' + BREED + 'x' + HOOG + ', ' + AANTAL + ' vijanden' + (GEENPLAFOND ? ', zonder plafond' : ''));
  for (const m of ['oud', 'gl', 'geen']){
    const a = stat(uit[m][0]), b = stat(uit[m][1]);
    console.log({ oud: 'Canvas 2D', gl: 'WebGL    ', geen: 'geen gloed' }[m] + '  eerste seconde: gem ' + a.gem + ', p95 ' + a.p95 + ', max ' + a.max
      + '   daarna: gem ' + b.gem + ', p95 ' + b.p95 + ', max ' + b.max);
  }
  console.log('waarvan in de effecten (processor, zonder het wachten op de kaart) / het wachten op de kaart (eerste kopie per beeld):');
  for (const m of ['oud', 'gl']){
    const a = stat(fx[m][0]), b = stat(fx[m][1]), c = stat(sync[m][0]), d = stat(sync[m][1]);
    console.log({ oud: 'Canvas 2D', gl: 'WebGL    ' }[m] + '  eerste seconde: effecten gem ' + a.gem + ', p95 ' + a.p95 + ', max ' + a.max + ' / wachten gem ' + c.gem + ', max ' + c.max
      + '   daarna: effecten gem ' + b.gem + ', p95 ' + b.p95 + ', max ' + b.max + ' / wachten gem ' + d.gem + ', max ' + d.max);
  }
  console.log('renderer: ' + info.renderer + (/SwiftShader/i.test(info.renderer || '') ? '  (software: geen grafische kaart, de WebGL-tijden zijn te somber)' : ''));
  ok('WebGL werkt en tekent (sprites, houdingen en stukken op de kaart)', info.sprites > 0 && info.houdingen > 0 && info.stukken > 0 && !info.mis, info);

  if (shots){
    fs.mkdirSync(shots, { recursive: true });
    // bevroren (gameTempo 0: niemand beweegt, het vuur stroomt niet) en volle gloed, dan oud en nieuw van hetzelfde beeld
    // los van elkaar: een van elke soort, met het voorbeeld van het afstelpaneel (iedereen gloeit), zodat je elke rand ziet
    await modus('oud'); await leeg();
    await page.evaluate(() => {
      KOVU_AURA.voorbeeld = true; const px = playerX();
      const b = makeBandiet(px - 330, -1, false); b.base = 0; b.hp = 9999; bandieten.push(b);
      const s = makeSchildman(px - 140, -1, 'normaal'); s.base = 0; s.hp = 9999; schildmannen.push(s);
      const k = makeKooiman(px + 160, 1, false, false); k.base = 0; k.hp = 9999; kooimannen.push(k);
      const h = makeHyena(px + 340, 1, { laughed: false, lachT: Infinity }); h.base = 0; h.hp = 9999; hyenas.push(h);
    });
    await page.waitForTimeout(2500);
    await page.evaluate(() => { gameTempo = 0; for (const L of [bandieten, schildmannen, kooimannen, hyenas]) for (const s of L) s.kovuG = 1; });
    await page.waitForTimeout(600);
    const knip = () => page.evaluate(() => cv.toDataURL('image/png'));
    const oud = await knip();
    await modus('gl'); await page.waitForTimeout(400);
    const nieuw = await knip();
    const geen = await (async () => { await modus('geen'); await page.waitForTimeout(400); return knip(); })();
    await modus('oud');
    const r = await page.evaluate(async ([oud, nieuw, geen]) => {
      const laad = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.src = src; });
      const [A, B, C] = await Promise.all([oud, nieuw, geen].map(laad));
      // het hele beeld naast elkaar, en uitvergroot (3x) op de vijanden het dichtst bij Amir
      const heel = document.createElement('canvas'); heel.width = A.width * 2 + 8; heel.height = A.height;
      const g = heel.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, heel.width, heel.height);
      g.drawImage(A, 0, 0); g.drawImage(B, A.width + 8, 0);
      const zoom = (bx, by, bw, bh, k) => { const c = document.createElement('canvas'); c.width = (bw * k) * 3 + 16; c.height = bh * k;
        const h = c.getContext('2d'); h.imageSmoothingEnabled = false; h.fillStyle = '#000'; h.fillRect(0, 0, c.width, c.height);
        [C, A, B].forEach((im, i) => h.drawImage(im, bx, by, bw, bh, i * (bw * k + 8), 0, bw * k, bh * k)); return c.toDataURL('image/png'); };
      const W = A.width, H = A.height;
      return { heel: heel.toDataURL('image/png'), z1: zoom(W * 0.34, H * 0.4, W * 0.2, H * 0.44, 3), z2: zoom(W * 0.6, H * 0.4, W * 0.24, H * 0.44, 3) };
    }, [oud, nieuw, geen]);
    const schrijf = (naam, url) => fs.writeFileSync(path.join(shots, naam), Buffer.from(url.split(',')[1], 'base64'));
    schrijf('naast_elkaar.png', r.heel); schrijf('zoom_links.png', r.z1); schrijf('zoom_rechts.png', r.z2);
    console.log('afdrukken in ' + shots + ': naast_elkaar.png (links Canvas 2D, rechts WebGL), zoom_links.png en zoom_rechts.png (geen gloed, Canvas 2D, WebGL; 3x)');
    await page.evaluate(() => { gameTempo = 1; KOVU_AURA.voorbeeld = false; });
  }

  if (VERLIES){
    // de terugval: de context gaat verloren, het spel tekent verder via Canvas 2D; komt hij terug, dan weer WebGL
    await modus('gl'); await leeg(); await spawn(); await page.waitForTimeout(1500);
    const v = await page.evaluate(async () => {
      const ext = gl.getExtension('WEBGL_lose_context'); ext.loseContext();
      await new Promise(r => setTimeout(r, 600));
      prooiRanden = new Map();
      await new Promise(r => setTimeout(r, 300));
      const tijdens = { klaar: glKlaar(), aan: glKovuAan(), randen: prooiRanden.size };
      ext.restoreContext();
      await new Promise(r => setTimeout(r, 800));
      await new Promise(r => setTimeout(r, 500));
      return { tijdens, na: { klaar: glKlaar(), aan: glKovuAan(), tex: glTex.size, stukken: glStukken.size } };
    });
    ok('context lost: terug naar Canvas 2D (gebakken randen), daarna weer WebGL', !v.tijdens.klaar && v.tijdens.randen > 0 && v.na.klaar && v.na.tex > 0 && v.na.stukken > 0, v);
    for (const f of [...fouten]) if (/CONTEXT_LOST|context lost|WebGL: /i.test(f)) fouten.delete(f);
  }
  for (const f of [...fouten]) if (f.includes('ERR_TUNNEL') || f.includes('api.github.com') || /GPU stall|GroupMarkerNotSet|Automatic fallback to software WebGL|willReadFrequently/.test(f)) fouten.delete(f);
  ok('geen fouten of 404', fouten.size === 0, [...fouten].slice(0, 8));
  console.log(fout ? fout + ' fout(en)' : 'alles in orde');
  await browser.close(); srv.close();
  process.exit(fout ? 1 : 0);
});
