// Proefrit voor het gevecht met N'dondo (NDO, notities/nando.md): laadt N'dondo: Test 2 en bewijst wat de overdracht vroeg.
//   node tools/nando_gevecht_test.js [map voor de afdrukken] [--level=3] [--deel=komt,bukken,spring,speer,open,dood,worp,slam,vuur,blad,vecht,terug,simpel,fix,wervel,verbrandt,geest]
// Bukken en springen worden stap voor stap nagerekend (vast 1/60 s), de speren, de grondklap en het vuur lopen in het echte spel.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), args = process.argv.slice(2);
const shots = args.find(a => !a.startsWith('--')) || null, deel = ((args.find(a => a.startsWith('--deel=')) || '').slice(7) || '').split(',').filter(Boolean);
const LV = +((args.find(a => a.startsWith('--level=')) || '').slice(8) || 2);   // 2, 3 of 4 (3: de snelle haal, 4: Correctie animaties 1)
const wil = k => !deel.length || deel.includes(k);
let mis = 0; const zeg = (ok, t) => { if (!ok) mis++; console.log((ok ? 'goed  ' : 'FOUT  ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: shots ? 2 : 1 });
  page.setDefaultTimeout(90000);
  const fouten = new Set();
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) fouten.add(r.status() + ' ' + r.url()); });
  let n = 0;
  const foto = async naam => { if (!shots) return; fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, String(n++).padStart(3, '0') + '_' + naam + '.png') }); };
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await page.waitForFunction(() => typeof setLevel === 'function' && typeof NANDO_LEVELS !== 'undefined');
  await page.waitForTimeout(1000);
  const start = async wapen => {
    await page.evaluate(([w, LV]) => { duoKeuze.wapen = w; setLevel(LV - 1, NANDO_LEVELS); duoKeuzeDoor = true; beginPlay('normal'); }, [wapen, LV]);
    await page.waitForFunction(() => running && !laadWacht); await page.waitForTimeout(300);
    await page.evaluate(() => { world = -1100; lives = 99; });
    await page.waitForFunction(() => reinieren.length && nanData && nanKlaar());
    await page.evaluate(() => {
      window.N = () => reinieren.find(s => s.nando);
      // zet hem stil op zoveel Amir van Amir, aan kant k (1: rechts van Amir), klaar voor een proef
      window.stel = (ver, k) => { const s = N(); s.x = world + k * ver * reinaA(); s.face = -k; s.hp = s.maxHp = 99; s.inv = s.reactT = s.tell = 0; s.leeg = s.licht = false; s._ontwijk = null; s.slam = false;
        s.gezien = true; s.wacht = s.worpT = 1e9; s.anim = 'stil'; s.fr = 0; s.t = 0; s.off = s.offOud = 0; nanVlieg = []; lives = 99; invuln = 0; hurt = 0; knock = 0; return s; };
      // speel een slag stap voor stap af; springT: zoveel s na het begin springt Amir (null: hij staat of bukt zoals hij nu is)
      window.speel = (anim, ver, k, springT) => { const s = stel(ver, k), w0 = world, h0 = ph, voor = lives; nanZet(s, anim); const raak = [];
        for (let t = 0; t < 4 && s.anim === anim; t += 1 / 60){ if (springT != null){ const u = t - springT; ph = u > 0 ? Math.max(0, JUMP_V * u - GRAVITY * u * u / 2) : 0; }
          world = w0; invuln = 0; const v = lives; updateNando(s, 1 / 60, reiPl, reiCl); if (lives < v) raak.push(s.fr); }
        world = w0; ph = h0; invuln = 0; hurt = 0; knock = 0; lives = 99; s.wacht = 1e9; return raak; };
    });
  };
  if (wil('tempo')){                               // hoe lang duurt elke fase echt, met de waarschuwing erbij
    await start('speer');
    const r = await page.evaluate(() => { const uit = {}; for (const a of ['haal1', 'haal4', 'haal2']){ const s = stel(3, 1); s._tellZak = s.tellZak = [0.42, 0.42]; ndoSlaat(s, a); let t = 0, raak = null, beeld = null, hang = 0;
      while (s.anim === a && t < 5){ if (s.tell > 0){ hang += 1 / 60; beeld = s.fr; } updateNando(s, 1 / 60, reiPl, reiCl); t += 1 / 60; if (raak === null && ndoSlagNr(s) >= 0) raak = t; } uit[a] = { hangt: beeld + ' (' + hang.toFixed(2) + ' s)', totRaak: +raak.toFixed(2), totaal: +t.toFixed(2) }; } return uit; });
    console.log('      ', JSON.stringify(r)); zeg(Object.values(r).every(q => q.totRaak >= 0.45), 'van het begin van een slag tot het eerste raakbeeld minstens 0,45 s');
  }
  if (wil('stop')){                                // de hitstop: solo staat de wereld stil, in Co-op alleen zijn beeld en de aanval van Amir
    await start('speer');
    const r = await page.evaluate(() => { const uit = {}; let s = stel(1, 1); hitstop = 0; s.wankT = 9; hitNando(s, 'steek'); uit.solo = hitstop;
      hitstop = 0; stel(0.9, 1); s = N(); invuln = 0; nanZet(s, 'haal1'); for (let i = 0; i < 90 && !hitstop; i++) updateNando(s, 1 / 60, reiPl, reiCl); uit.amir = hitstop; uit.hap = s._hap && s._hap.a;
      const oud = mpCoopAan; mpCoopAan = () => true; hitstop = 0.05; coopHapRust = 0; coopHapStap(1 / 60); uit.coop = [hitstop, coopHapT]; uit.dt = [coopHapDt(0.04), +coopHapDt(0.04).toFixed(3)]; hitstop = 0.05; coopHapStap(0.01); uit.rust = [hitstop, coopHapT]; mpCoopAan = oud; coopHapT = coopHapRust = 0;
      return uit; });
    console.log('      ', JSON.stringify(r)); zeg(r.solo === 0.05 && r.amir === 0.07 && r.hap === 'haal1' && r.coop[0] === 0 && r.coop[1] === 0.05 && r.dt[0] === 0 && r.dt[1] === 0.03 && r.rust[0] === 0 && r.rust[1] <= 0, 'de hitstop: solo de wereld, Co-op alleen de aanval');
  }
  if (wil('lading') && LV >= 3){                  // zijn zwaard loopt vol goud, en dan gooit hij de lichtworp; een klap op jou scheelt 2 s
    await start('speer');
    for (const [naam, lad] of [['half', 0.55], ['vol', 1]]){ await page.evaluate(l => { const s = stel(1.3, 1); s.lad = l; s.ladT = 0.3; paused = true; }, lad); await page.waitForTimeout(250); await foto('lading_' + naam); await page.evaluate(() => { paused = false; }); }
    const r = await page.evaluate(() => { const uit = {}; let s = stel(4, 1); s.lad = 0; s.hp = 14; s.maxHp = 14; let t = 0; while (s.lad < 1 && t < 30){ ndoLaadStap(s, 1 / 60); t += 1 / 60; } uit.vol = +t.toFixed(1);
      s.wacht = 0; s.worpT = 9; for (let i = 0; i < 200 && s.anim !== 'worpg'; i++) updateNando(s, 1 / 60, reiPl, reiCl); uit.a = s.anim; uit.licht = s.licht; for (let i = 0; i < 200 && s.lad >= 1; i++) updateNando(s, 1 / 60, reiPl, reiCl);
      uit.los = [s.lad, s.leeg, nanVlieg.map(v => v.soort).join()]; for (let i = 0; i < 200 && s.anim === 'worpg'; i++) updateNando(s, 1 / 60, reiPl, reiCl); uit.na = s.anim; s.lad = 0; invuln = 0; ndoRaakStop(s); uit.eraf = +(s.lad * NDO.lading.koel).toFixed(2); return uit; });
    console.log('      ', JSON.stringify(r)); zeg(Math.abs(r.vol - 13) < 0.2 && r.a === 'worpg' && r.licht && r.los[0] < 0.1 && !r.los[1] && /licht/.test(r.los[2]) && r.na === 'hijg' && r.eraf === 2, 'vol goud: hij gooit het gouden zwaard en houdt zijn eigen');
  }
  if (wil('fix') && LV === 4){                     // Correctie animaties 1 (NAN_FIX): de houw, de vaart, de rem, de draai en de duw
    await start('speer');
    const r = await page.evaluate(() => { const uit = {}, A = reinaA(), dt = 1 / 60, w0 = world; let s = stel(1.2, 1);
      uit.dicht = speel('haal1', 1.2, 1); uit.ver = speel('haal1', 3.2, 1); uit.andersom = speel('haal1', 1.2, -1);
      // uit de ren: hij komt van ver, en slaat zonder eerst stil te staan
      s = stel(5, 1); s.wacht = 0; s.vastT = 0; s.worpT = 99; s.sprongT = 99; s.lad = 0; s._zak = ['haal1', 'haal1', 'haal1']; s.vorige = []; s.plan = 'haal1'; let v = 0, x = 0, top = 0;
      for (let i = 0; i < 400 && s.anim !== 'haal1'; i++){ x = s.x; updateNando(s, dt, reiPl, reiCl); v = Math.abs(s.x - x) / dt / A; if (s.anim === 'ren1') top = Math.max(top, v); if (i === 3) uit.begin = +v.toFixed(2); }
      uit.top = +top.toFixed(2); const x0 = s.x; let slot = 0; for (let i = 0; i < 24; i++){ x = s.x; updateNando(s, dt, reiPl, reiCl); if (i === 1) slot = Math.abs(s.x - x) / dt / A; } uit.vaart = +slot.toFixed(2); uit.glijdt = +(Math.abs(s.x - x0) / A).toFixed(2);
      // de draai: pas halverwege kijkt hij om
      s = stel(3, 1); s.face = 1; updateNando(s, dt, reiPl, reiCl); uit.draai = [s.anim, s.face]; let n = 0; while (s.anim === 'draai' && n < 60){ updateNando(s, dt, reiPl, reiCl); n++; } uit.om = [s.face, +(n * dt).toFixed(2)];
      // een treffer: hij schuift weg, en de tweede (geen wankel) knikt hij alleen
      s = stel(1.2, 1); s.wankT = 0; x = s.x; hitNando(s, 'steek'); uit.pijn = s.anim; for (let i = 0; i < 40; i++) updateNando(s, dt, reiPl, reiCl); uit.duw = +((s.x - x) / A).toFixed(2);
      s = stel(1.2, 1); s.wankT = 9; x = s.x; hitNando(s, 'steek'); uit.ruk = [s.anim, s.rukT > 0]; for (let i = 0; i < 40; i++) updateNando(s, dt, reiPl, reiCl); uit.duw2 = +((s.x - x) / A).toFixed(2);
      // de rem: Amir is ineens dichtbij terwijl hij rent en moet wachten
      s = stel(4, 1); s.wacht = 0; s.worpT = s.sprongT = 99; for (let i = 0; i < 40; i++) updateNando(s, dt, reiPl, reiCl); uit.rent = s.anim; s.wacht = 1; updateNando(s, dt, reiPl, reiCl); uit.rem = s.anim; world = w0; hitstop = 0; return uit; });
    console.log('      ', JSON.stringify(r));
    zeg(r.dicht.length > 0 && r.andersom.length > 0 && r.dicht[0] >= 6 && r.ver.length === 0, 'de houw raakt dichtbij, van beide kanten, en van ver niet');
    zeg(r.begin < 1 && r.top > 1.9 && r.vaart > 1 && r.glijdt > 0.15, 'hij trekt op en neemt zijn vaart mee in de slag');
    zeg(r.draai[0] === 'draai' && r.draai[1] === 1 && r.om[0] === -1 && r.om[1] < 0.25 && r.rent === 'ren1' && r.rem === 'rem', 'hij draait om en remt');
    zeg(r.pijn === 'geraakt' && r.duw > 0.2 && r.ruk[0] !== 'geraakt' && r.ruk[1] && r.duw2 > 0.05 && r.duw2 < r.duw, 'een treffer duwt hem weg, zonder wankelen minder');
  }
  if (wil('wervel') && LV === 4){                  // de dubbele en driedubbele wervel jagen je na: te laat achteruit is raak, op tijd niet, en bukken helpt altijd (NAN_FIX.reis)
    await start('speer');
    const r = await page.evaluate(() => { const uit = {}, A = reinaA(), V = reinaAmirV() / A, dt = 1 / 60;
      // Amir loopt op beginT s (vanaf het eind van de waarschuwing; min is eerder) achteruit, met snelheid v (Amir per s)
      const weg = (anim, ver, beginT, v) => { const s = stel(ver, 1), w0 = world; let t = 0, los = null; const raak = []; ndoSlaat(s, anim); s.houdT = 0.42;
        for (let i = 0; i < 400 && s.anim === anim; i++){ const eind = los === null ? -0.42 + (s.tell > 0 ? 0.42 - s.tell : 0) : t - los; if (s.fr > s0(anim) && los === null) los = t; if (eind >= beginT) world -= v * A * dt; invuln = 0; const l = lives; updateNando(s, dt, reiPl, reiCl); if (lives < l) raak.push(s.fr); t += dt; hitstop = 0; hurt = knock = 0; }
        world = w0; lives = 99; return raak.length; }, s0 = a => NAN_FIX.houd[a];
      for (const a of ['haal2x', 'haal2y']) uit[a] = { laat: [1.2, 1.6, 2, 2.2].map(v => weg(a, v, 0, V)), laatRen: [1.2, 1.6, 2].map(v => weg(a, v, 0, V * 1.7)), vroegRen: [1.6, 2, 2.2].map(v => weg(a, v, -0.42, V * 1.7)), stil: weg(a, 1.6, 99, 0) };
      let s = stel(1.5, 1); s.vorige = []; s.hp = 14; s._zak = ['haal2']; uit.eerst = ndoPlan(s); s.vorige = []; s.hp = 3; s._zak = ['haal2']; uit.dan = ndoPlan(s);
      s = stel(1.5, 1); nanZet(s, 'haal2y'); let t = 0; while (s.anim === 'haal2y' && t < 5){ updateNando(s, dt, reiPl, reiCl); t += dt; } uit.duur = +t.toFixed(2); uit.na = [s.anim, s.worpOpen > 0]; hitstop = 0; return uit; });
    console.log('      ', JSON.stringify(r));
    for (const a of ['haal2x', 'haal2y']){ zeg(r[a].laat.every(n => n > 0) && r[a].laatRen[0] > 0, a + ': te laat achteruit lopen is raak'); zeg(r[a].vroegRen.every(n => !n), a + ': meteen wegrennen bij de waarschuwing werkt nog'); }
    zeg(r.eerst === 'haal2x' && r.dan === 'haal2y' && r.na[0] === 'hijg' && r.na[1], 'eerst dubbel, in de tweede helft drie keer, en daarna hijgt hij');
  }
  if (wil('geest') && LV === 4){                   // na zijn dood mag het vorige beeld (de overgang) niet blijven hangen
    await start('speer'); const r = [];
    for (const a of ['haal1', 'haal2x', 'stil']){
      await page.evaluate(a => { const s = stel(1.6, 1); s.st = 'aan'; s.wacht = s.worpT = 1e9; s.hp = 14; nanZet(s, a); if (a !== 'stil') s.fr = 8; }, a); await page.waitForTimeout(120);
      await page.evaluate(() => { const s = N(); s.hp = 1; s.inv = 0; hitNando(s, 'steek'); }); await page.waitForTimeout(700);
      r.push([a, ...await page.evaluate(() => { const s = N(); return [s.st, s.anim, +(s.mengT || 0).toFixed(3), +(s.rukT || 0).toFixed(3)]; })]); await foto('geest_' + a);
    }
    console.log('      ', JSON.stringify(r)); zeg(r.every(q => q[1] === 'dood' && !q[3] && !q[4]), 'na zijn dood blijft er geen geest van zijn vorige houding staan');
  }
  if (wil('verbrandt') && LV >= 3){                 // de backjump van Torch verbrandt zijn dolk en slaat zijn zwaard neer; het gouden zwaard gaat erdoorheen
    await start('vuur');
    const r = await page.evaluate(() => { const uit = {}, k = facing === 1 ? 1 : -1; for (const soort of ['klein', 'groot', 'licht']){ stel(4, k); const A = reinaA(), v = { soort, x: world + k * 1.2 * A, y: NAN.worp[soort].hoog, dir: -k, van: world + k * 4 * A, vy: 0, rot: 0, t: 0, vast: false, base: 0, schade: 1, id: 0 }; nanVlieg = [v];
      vsBrandWeg({ x0: world, h0: ph, kant: k }, 2, 1.6); uit[soort] = [nanVlieg.length, !!v.val]; } nanVlieg = []; return uit; });
    console.log('      ', JSON.stringify(r)); zeg(!r.klein[0] && r.groot[0] && r.groot[1] && r.licht[0] && !r.licht[1], 'het vuur verbrandt de dolk, slaat het zwaard neer, en laat het licht door');
    // echt: springen, F, en de dolk is op dat moment d Amir weg. Dichtbij en halverwege haalt de straal (0,3 s) hem weg; ver weg was F te vroeg
    const rij = [];
    for (const d of [0.8, 1.4, 2, 2.6, 5]){
      await page.waitForFunction(() => onGround && !jump && !vsTerug);
      await page.evaluate(() => { const s = stel(6, facing === 1 ? 1 : -1); s.wacht = s.worpT = 1e9; lives = 99; invuln = hurt = 0; nanVlieg = []; vsHeeft = () => true; nanZet(s, 'stil'); });
      await page.keyboard.press('ArrowUp'); await page.waitForFunction(() => !onGround && ph > 0.25 * CHAR_H);
      await page.evaluate(d => { const k = facing === 1 ? 1 : -1, A = reinaA(), x = playerX() + k * d * A; vsDruk(); window.sprong = !!vsTerug;
        nanVlieg = [{ soort: 'klein', x, y: NAN.worp.klein.hoog, dir: -k, van: x, vy: 0, rot: 0, t: 0, vast: false, base: vloerBij(x, ph), schade: 1, id: 0 }]; }, d);
      await page.waitForTimeout(700); rij.push([d, ...await page.evaluate(() => [sprong, lives - 99, nanVlieg.length])]);
    }
    console.log('      ', JSON.stringify(rij));
    zeg(rij.every(r => r[1]) && rij.slice(0, 4).every(r => !r[2] && !r[3]), 'in het echte spel: de backjump haalt de dolk uit de lucht (0,8 tot 2,6 Amir weg)');
  }
  if (wil('komt')){
    await start('speer');
    await page.evaluate(() => { world = N().x + 5.5 * reinaA(); });
    const log = []; let naar = 0;
    for (let i = 0; i < 300 && !(naar && /^haal/.test(naar.a)); i++){ await page.waitForTimeout(100); const st = await page.evaluate(() => { const s = N(); return { a: s.anim, ver: +((playerX() - s.x) / reinaA()).toFixed(2), lv: lives, z: s.gezien }; }); if (!log.length || log[log.length - 1].a !== st.a) log.push(st); naar = st; if (i === 12) await foto('komt'); }
    console.log('      ', log.map(l => l.a + '@' + l.ver).join(' '));
    zeg(naar.z && log.some(l => l.a === 'ren1') && log.some(l => /^haal/.test(l.a)), 'hij ziet je, rent en slaat (levens ' + naar.lv + ')');
  }
  for (const w of ['speer', 'stok', 'vuur']) if (wil('bukken')){
    await start(w);
    const staand = await page.evaluate(() => ['haal2', 'haal2x', 'springw'].map(a => a + ': ' + [0.5, 0.9, 1.3].map(v => speel(a, v, 1).length).join('/')));
    await page.evaluate(() => stel(3, 1)); await page.keyboard.down('ArrowDown'); await page.waitForFunction(() => duckT >= 1);
    const uit = await page.evaluate(() => { const r = []; for (const a of ['haal2', 'haal2x', 'springw'].concat(nanFixAan() ? 'haal2y' : [])) for (const k of [-1, 1]) for (let v = 0.2; v < 3; v += 0.1){ const x = speel(a, v, k); if (x.length) r.push(a + ' ' + v.toFixed(1) + ' kant ' + k + ' beeld ' + x); } return { r, d: duckShare }; });
    if (w === 'speer'){ await page.evaluate(() => { const s = stel(0.8, 1); nanZet(s, 'haal2'); }); await page.waitForFunction(() => N().fr >= 18); await foto('bukken'); }
    await page.keyboard.up('ArrowDown');
    zeg(!uit.r.length, w + ': gebukt (' + uit.d.toFixed(2) + ') raakt geen enkele wervel, staand wel (' + staand.join(', ') + ') ' + uit.r.slice(0, 4).join('; '));
    zeg(staand.every(t => /: .*[1-9]/.test(t)), w + ': staand raakt de wervel');
  }
  if (wil('spring')){
    await start('speer');
    const u = await page.evaluate(LV => { const r = {}; for (const k of [-1, 1]) for (const v of [0.6, 0.9, 1.2]){ const st = speel('haal4', v, k), ok = []; for (let t = -0.4; t < 0.4; t += 0.04) if (!speel('haal4', v, k, t).some(f => f < 12)) ok.push(t.toFixed(2)); r[k + '/' + v] = [st.length, ok]; }
      const h = speel('haal1', 0.9, 1), ver = speel('haal1', LV >= 3 ? 3 : 2.2, 1); return { r, h, ver }; }, LV);   // Test 3 heeft een uitval
    console.log('      ', JSON.stringify(u.r));
    zeg(Object.values(u.r).every(q => q[0] >= 1 && q[1].length >= 2), 'een sprong op tijd gaat over de steek, staand raakt hij');
    zeg(u.h.length === 2 && !u.ver.length, 'de kruishaal raakt twee keer van dichtbij (' + u.h + ') en niet als je weg stapt');
  }
  if (wil('speer')){
    await start('speer');
    let hits = 0; const uit = [];
    for (let i = 0; i < 10; i++){
      const hp = await page.evaluate(i => { const s = stel(3 + (i % 5) * 0.6, i % 2 ? 1 : -1), dir = Math.sign(s.x - world), sc = nowScale(), V = JAV.tiles * JAV.tile * CHAR_H * sc; facing = dir; spear = false;
        jav = { x: world + dir * 0.6 * reinaA(), h: ph + 0.72 * CHAR_H, vx: dir * V, vh: 0, dir, state: 'vlucht', sa: dir === 1 ? 0 : Math.PI, t: 0, wob: 0, sag: 0, stand: false, hit: false, x0: world }; javLost = 0; window.J = jav; return s.hp; }, i);
      await page.waitForTimeout(420); if (i < 3) await foto('speer');
      await page.waitForFunction(() => J.state !== 'vlucht' && J.state !== 'val');
      const r = await page.evaluate(() => ({ hp: N().hp, a: N().anim, st: jav && jav.state, x: jav && jav.x, eind: endWall() }));
      if (r.hp < hp) hits++; uit.push((r.hp < hp ? 'raak' : 'langs') + '/' + r.st); if (r.st == null || r.x < r.eind) zeg(false, 'de speer is niet te halen');
      if (i === 4) zeg(hits === 2, 'van 5 speren op afstand raken er 2 (' + hits + ')');
    }
    zeg(hits === 4, 'van 10 speren raken er 4: ' + uit.join(' '));
    const dicht = await page.evaluate(() => { let r = 0; for (let i = 0; i < 5; i++){ const s = stel(1.4, 1); s._speerZak = [1, 1, 1, 1, 1]; jav = { x: world + 0.6 * reinaA(), h: 0.7 * CHAR_H, vx: 3000, vh: 0, dir: 1, state: 'vlucht', hit: false }; ndoSpeer(s); if (!s._ontwijk && s._speerZak.length === 5) r++; } jav = null; return r; });
    zeg(dicht === 5, 'van dichtbij gooien trekt geen knikker en raakt altijd');
    const rug = await page.evaluate(() => { const s = stel(4, 1); s.face = 1; s._speerZak = [1]; jav = { x: world, h: 0.7 * CHAR_H, vx: 1500, vh: 0, dir: 1, state: 'vlucht', hit: false }; ndoSpeer(s); jav = null; return !s._ontwijk; });
    zeg(rug, 'in zijn rug ontwijkt hij nooit');
  }
  if (wil('open')){
    await start('speer');
    const r = await page.evaluate(() => { const uit = {}; const klap = (z, soort, sch) => { const s = stel(1, 1); z(s); s.wankT = 9; const h = s.hp; hitNando(s, soort, sch); return h - s.hp; };
      uit.gewoon = klap(() => {}, 'steek'); uit.leeg = klap(s => { nanZet(s, 'trek'); s.leeg = true; }, 'steek'); uit.worp = klap(s => { nanZet(s, 'trek'); s.leeg = true; }, 'worp');
      uit.hand = klap(s => nanZet(s, 'salto', 20), 'steek'); uit.geest = (() => { const s = stel(1, 1), h = s.hp; gsKlap('reinieren', s, 2, 1); return h - s.hp; })();
      const s = stel(1, 1); s.wankT = 0; hitNando(s, 'steek'); uit.wankel = s.anim; s.inv = 0; nanZet(s, 'haal1'); hitNando(s, 'steek'); uit.door = s.anim; return uit; });
    zeg(r.gewoon === 1 && r.leeg === 2 && r.worp === 2 && r.hand === 2 && r.geest === 2, 'open telt dubbel, en Golden Opportunity geeft zijn volle schade ' + JSON.stringify(r));
    zeg(r.wankel === 'geraakt' && r.door === 'haal1', 'hij wankelt op de eerste treffer, en een slag loopt door');
  }
  if (wil('terug') && LV >= 3){                   // na een eigen worp hijgt hij: elke klap dubbel, een speer altijd raak (NAN_TEMPO.hijgTot)
    await start('speer');
    const r = await page.evaluate(() => { const uit = []; const D = 1 / 60;
      for (const [a, licht] of [['worpk', false], ['worpg', true]]) for (const soort of ['steek', 'stok', 'vuur', 'worp']){
        const s = stel(1.2, 1); s.wacht = 0; s.licht = licht; nanZet(s, a); let open = 0, los = 0, t = 0; const w0 = world; const gezien = new Set();
        for (; t < 6; t += D){ world = w0; invuln = 1; updateNando(s, D, reiPl, reiCl); gezien.add(s.anim); if (s.worpOpen > 0) open += D; else if (open) break; }
        const s2 = stel(1.2, 1); s2.licht = licht; nanZet(s2, a); for (let i = 0; i < 400 && !(s2.anim === 'hijg' && s2.fr === 12); i++) updateNando(s2, D, reiPl, reiCl);
        const h0 = s2.hp; hitNando(s2, soort); const e1 = h0 - s2.hp, a1 = s2.anim; for (let i = 0; i < 12; i++) updateNando(s2, D, reiPl, reiCl); const h1 = s2.hp; hitNando(s2, soort); const e2 = h1 - s2.hp;
        for (let i = 0; i < 60; i++) updateNando(s2, D, reiPl, reiCl); const h2 = s2.hp; s2.inv = 0; hitNando(s2, soort); uit.push([a, soort, +open.toFixed(2), gezien.has('hijg'), e1, a1, e2, h2 - s2.hp]); }
      return uit; });
    for (const q of r) zeg(q[2] > 1.6 && q[2] < 2.6 && q[3] && q[4] === 2 && q[5] === 'geraakt' && q[6] === 2 && q[7] === 1, 'na ' + q[0] + ', ' + q[1] + ': ' + q[2] + ' s open; ' + q[4] + ', ' + q[6] + ' en daarna ' + q[7] + ' schade');
    for (const f of [1, 6, 13, 20]){ await page.evaluate(f => { const s = stel(1.6, 1); nanZet(s, 'hijg'); s.fr = f; s.flash = 0; s.worpOpen = Infinity; s.openFlits = f === 1 ? 0.25 : 0; paused = true; }, f); await page.waitForTimeout(250); await foto('hijg_' + f); await page.evaluate(() => { paused = false; }); }
  }
  if (wil('simpel') && LV >= 3){                  // zonder steek; de sprong in de wervel is een gewone aanval, en daarna hijgt hij
    await start('speer');
    const r = await page.evaluate(() => { const D = 1 / 60, uit = { zak: {}, staand: [], buk: [], hijg: [] };
      const s0 = stel(1, 1); s0.hp = 14; s0.maxHp = 14; for (let i = 0; i < 100; i++){ const k = ndoPlan(s0); uit.zak[k] = (uit.zak[k] || 0) + 1; }
      for (const v of [1.9, 2.2, 2.5, 2.9]){ uit.staand.push(speel('springw', v, 1).length); duckShare = 0.68; uit.buk.push(speel('springw', v, 1).length); duckShare = 1; }
      for (const hp of [14, 5]){ const s = stel(2.4, 1), w = world; s.maxHp = 14; s.hp = hp; s.wacht = 0; ndoSlaat(s, 'springw'); const rij = []; let open = 0, t = 0;
        for (; t < 7; t += D){ world = w; invuln = 9; updateNando(s, D, reiPl, reiCl); if (rij[rij.length - 1] !== s.anim) rij.push(s.anim); if (s.worpOpen > 0) open += D; else if (open) break; } uit.hijg.push([hp, rij.join('>'), +open.toFixed(2)]); }
      let n = 0, w0; for (let i = 0; i < 40; i++){ const s = stel(2.6, 1); s.hp = 14; s.maxHp = 14; w0 = world; s.gezien = true; s.wacht = 0; s.worpT = 9; s.lad = 0; s.sprongT = 0; s.sprongKeus = false; if (i) s._sprongZak = window.Z; for (let q = 0; q < 6; q++){ world = w0; invuln = 9; updateNando(s, D, reiPl, reiCl); } window.Z = s._sprongZak; if (s.anim === 'springw') n++; }
      uit.kans = n; world = w0; lives = 99; return uit; });
    console.log('      ', JSON.stringify(r));
    zeg(!r.zak.haal4 && r.zak.haal1 > 40 && (r.zak.haal2 || r.zak.haal2x) > 25, 'geen steek meer in zijn zak'); zeg(r.staand.every(q => q >= 1) && r.buk.every(q => q === 0), 'de sprong raakt staand vanaf 1,9 tot 2,9 Amir, en gebukt nooit');
    zeg(r.hijg.every(q => /hijg/.test(q[1]) && q[2] > 1.4 && q[2] < 2), 'na de sprong hijgt hij, ook na de dubbele wervel'); zeg(r.kans === 20, 'op middelafstand springt hij een op twee keer (' + r.kans + ' van 40)');
    for (const [a, fr] of [['haal1', 2], ['springw', 3], ['springw', 12]]){ await page.evaluate(([a, fr]) => { const s = stel(1.8, 1); nanZet(s, a); s.fr = fr; s.flash = 0; s.houd = null; if (fr < 5){ s.tellVol = 1; s.tell = 0.05; } paused = true; }, [a, fr]); await page.waitForTimeout(250); await foto('aanloop_' + a + '_' + fr); await page.evaluate(() => { paused = false; }); }
  }
  if (wil('worp')){
    await start('speer');
    for (const [a, soort, sch] of [['worpk', 'klein', 1], ['worpg', 'groot', 2]]) for (const buk of [false, true]){
      if (buk){ await page.keyboard.down('ArrowDown'); await page.waitForFunction(() => duckT >= 1); }
      await page.evaluate(a => { const s = stel(4, -1); s.vrij = true; nanZet(s, a); }, a);   // vrij: na de worp blijft hij staan
      if (a === 'worpg' && !buk){ await page.waitForFunction(() => nanVlieg.length && nanVlieg[0].t > 0.2); await foto('zwaardworp'); }
      await page.waitForFunction(() => nanVlieg.length && nanVlieg[0].vast); const lv = await page.evaluate(() => 99 - lives);
      if (a === 'worpg' && !buk){ await foto('lege_handen'); const leeg = await page.evaluate(() => N().leeg); await page.waitForFunction(() => N().anim === 'trek' && N().fr >= 22 || N().anim === 'stil'); zeg(leeg && !(await page.evaluate(() => N().leeg)), 'na het grote zwaard is hij open tot hij een nieuw heeft'); }
      if (buk) await page.keyboard.up('ArrowDown');
      zeg(lv === (buk ? 0 : sch), soort + (buk ? ' gebukt' : ' staand') + ': ' + lv + ' schade');
      await page.waitForTimeout(400);
    }
    for (const buk of [false, true]){
      if (buk){ await page.keyboard.down('ArrowDown'); await page.waitForFunction(() => duckT >= 1); }
      await page.evaluate(() => { const s = stel(3.6, -1); s.vrij = true; s.licht = true; window.WORP = []; const w = nanWerp; if (!window.W0){ window.W0 = w; nanWerp = (s, k) => { WORP.push(s.licht ? 'licht' : k); W0(s, k); }; } nanZet(s, 'worpg'); });
      if (!buk){ await page.waitForFunction(() => N().fr >= 13); await foto('licht_gloed'); }
      await page.waitForFunction(() => nanVlieg.length && nanVlieg[0].t > 0.22); if (!buk) await foto('licht_vlucht');
      await page.waitForFunction(() => !nanVlieg.length && N().anim === 'stil'); if (!buk) await foto('licht_terug');
      const r = await page.evaluate(() => ({ lv: 99 - lives, leeg: N().leeg, w: WORP.join('+') })); if (buk) await page.keyboard.up('ArrowDown');
      zeg(r.lv === (buk ? 0 : 1) && !r.leeg, 'de lichtworp' + (buk ? ' gebukt' : ' staand') + ': ' + r.lv + ' schade, en geen lege handen (' + r.w + ')');
    }
  }
  if (wil('slam')){
    await start('stok');
    const uit = [];
    for (let i = 0; i < 6; i++){
      await page.evaluate(i => { const s = stel(1.7 + (i % 3) * 0.3, i % 2 ? 1 : -1); facing = Math.sign(s.x - world); if (i >= 3) s.hp = 5; window.HP0 = s.hp; gkKoelT = 0; window.A = []; }, i);
      await page.keyboard.press('ArrowUp'); await page.waitForFunction(() => ph > 0.6 * CHAR_H);
      await page.evaluate(() => { if (!gkFase) gkStart(); });
      const zien = new Set(); let gefoto = false;
      for (let t = 0; t < 40; t++){ const a = await page.evaluate(() => [N().anim, N().fr, !!gkRaak]); zien.add(a[0]); if (!gefoto && a[0] === 'springw' && a[1] >= 10){ gefoto = true; await foto('slam'); } await page.waitForTimeout(60); }
      uit.push(await page.evaluate(() => HP0 - N().hp) + ':' + [...zien].filter(a => a !== 'stil').join('+')); await page.waitForFunction(() => onGround);
      await page.waitForFunction(() => N().anim === 'stil');
    }
    const over = q => q.filter(u => /^0:.*springw/.test(u)).length;
    zeg(over(uit.slice(0, 3)) === 2 && over(uit.slice(3)) === 2, 'van 3 grondklappen springt hij er over 2: ' + uit.join('  '));
    zeg(uit.slice(3).filter(u => /springw/.test(u)).every(u => /haal2x/.test(u)), 'op de tweede helft gaat de sprong door in de dubbele wervel');
  }
  if (wil('vuur')){
    await start('vuur');
    const uit = [];
    for (let i = 0; i < 6; i++){
      await page.evaluate(i => { const s = stel(1.0, i % 2 ? 1 : -1); facing = Math.sign(s.x - world); window.HP0 = s.hp; vsKool.length = 0; vsHeeft = () => true; }, i);
      await page.keyboard.press('ArrowUp'); await page.waitForFunction(() => ph > 0.3 * CHAR_H);
      await page.evaluate(() => vsBackjump());
      const zien = new Set(); for (let t = 0; t < 32; t++){ const a = await page.evaluate(() => [N().anim, N().fr]); zien.add(a[0]); if (i < 3 && a[0] === 'salto' && a[1] >= 7 && a[1] < 10) await foto('salto'); await page.waitForTimeout(60); }
      uit.push(await page.evaluate(() => HP0 - N().hp) + ':' + [...zien].filter(a => a !== 'stil').join('+')); await page.waitForFunction(() => onGround && N().anim === 'stil');
    }
    zeg(uit.slice(0, 3).filter(u => u.startsWith('0:salto')).length === 2 && uit.slice(3).filter(u => u.startsWith('0:salto')).length === 2, 'van 3 backjumps springt hij uit 2 weg, uit 1 brandt hij: ' + uit.join('  '));
  }
  if (wil('blad')){                                // elk raakbeeld met de hitboxen aan, links en rechts
    await start('speer');
    const lijst = await page.evaluate(() => { showBoxes = true; const r = []; for (const a in NDO.slag) for (const [v, t] of NDO.slag[a]) for (let f = v; f <= t; f++) r.push([a, f]); return r; });
    if (shots) for (const k of [1, -1]) for (const [a, f] of lijst){
      await page.evaluate(([a, f, k]) => { const s = stel(1.2, k); godMode = true; paused = true; s.anim = a; s.fr = f; nanReis(s); s.offOud = s.off; }, [a, f, k]);
      await page.waitForTimeout(40); await foto('blad_' + (k < 0 ? 'rechts' : 'links') + '_' + a + '_' + f);
    }
    const leeg = await page.evaluate(l => { paused = false; godMode = false; showBoxes = false; return l.filter(([a, f]) => !nanData.blad[nanF(a)[f][0]]).map(q => q.join(' ')); }, lijst);
    console.log('       raakbeelden: ' + lijst.length + ', zonder zichtbaar blad: ' + leeg.join(', '));
  }
  for (const d of ['dood1', 'dood2']) if (wil('dood')){
    await start('speer');
    await page.evaluate(d => { const s = stel(1.5, 1); s._doodZak = [d]; s.hp = 1; hitNando(s, 'steek'); window.T0 = performance.now(); }, d);
    const dicht = await page.evaluate(() => { const s = N(), h = s.hp; s.inv = 0; return !hitNando(s, 'steek') && s.hp === h && !mpcLeeft(s); });
    await page.waitForFunction(d => N().anim === d + 'p', d); await foto('pauze_' + d); await page.waitForFunction(() => N().lig); await foto('ligt_' + d);
    const r = await page.evaluate(d => { const s = N(); return { a: s.anim, eind: s.fr === nanF(d).length - 1, pauze: s.doodPauze }; }, d);
    await page.waitForFunction(() => won);
    zeg(dicht && r.a === d && r.eind && r.pauze >= 1.6 && r.pauze < 2.2, d + ': eindigt liggend, na ' + r.pauze.toFixed(2) + ' s pauze, en het level is uit');
    await page.evaluate(() => { won = false; document.getElementById('win').classList.remove('on'); });
  }
  if (wil('vecht')){                               // een echt gevecht: Amir staat stil, slaat soms, en hij doet wat hij wil
    await start('speer');
    await page.evaluate(() => { const s = stel(4.5, -1); s.hp = s.maxHp = 14; s.wacht = s.worpT = 0; });
    const log = [];
    for (let i = 0; i < 260; i++){
      await page.waitForTimeout(100);
      const st = await page.evaluate(i => { const s = N(); if (!s) return null; if (i % 40 === 39){ world = s.x + (i % 80 === 39 ? 4.6 : 1.5) * reinaA(); } if (i % 25 === 24){ s.inv = 0; hitNando(s, 'steek'); } invuln = 0; return { a: s.anim + (s.licht ? '*' : ''), hp: s.hp, lv: lives, ver: +((playerX() - s.x) / reinaA()).toFixed(1) }; }, i);
      if (st && (!log.length || log[log.length - 1].a !== st.a)) log.push(st); if (shots && i % 6 === 0) await foto('vecht');
    }
    console.log('      ', log.map(l => l.a + '@' + l.ver + '/' + l.hp + '/' + l.lv).join(' '));
    zeg(new Set(log.map(l => l.a)).size >= 7, 'in 26 s vechten gebruikt hij ' + new Set(log.map(l => l.a)).size + ' animaties');
  }
  console.log(fouten.size ? [...fouten].join('\n') : 'geen fouten in de console');
  await browser.close(); srv.close(); process.exit(mis || fouten.size ? 1 : 0);
});
