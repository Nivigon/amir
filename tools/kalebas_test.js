// De kalebas van Torch (KAL): slokken die op kunnen, bijvullen bij Duka, de drie upgrades op volgorde, de Dew Gourd (itemvakje en water), de fonteintjes van de
// tussenronde op de drie kaarten, Undo, een bezoek met alleen Kivuli, een nieuw potje en de winkelkamer.
// node tools/kalebas_test.js [--deel regels|olie|beeld|dye|ishmul|raid|kamer] [--shots map]      Exitcode 1 bij een misser
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.css': 'text/css' };
const arg = n => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1]; }, shots = arg('--shots'), deel = arg('--deel'), doe = d => !deel || deel === d;
let mis = 0; const meld = (ok, t, wat) => { if (!ok) mis++; console.log((ok ? 'OK   ' : 'FOUT ') + t + (ok || wat === undefined ? '' : '  ' + JSON.stringify(wat))); };
const srv = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: shots ? 2 : 1 }), url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  page.on('pageerror', e => meld(false, 'fout in de pagina: ' + e.message));
  page.on('response', r => { if (r.status() === 404) meld(false, '404 ' + r.url()); });
  await page.route(u => !u.href.startsWith('http://127.0.0.1'), r => r.abort());   // nooit een regel naar de echte testlog
  const foto = async n => { if (shots) await page.screenshot({ path: path.join(shots, 'kalebas_' + n + '.png') }); };
  const lobby = async kaart => {
    await page.goto(url, { timeout: 120000 }); await page.waitForFunction(() => typeof mpSoloOpen === 'function'); await page.waitForTimeout(800);
    await page.evaluate(() => mpSoloOpen()); await page.waitForTimeout(400); await page.evaluate(k => mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = k; }), kaart); await page.click('#mpwpvuur');
    await page.waitForFunction(() => va && va.klaar && vfKan('vlam'), null, { timeout: 60000 }); await page.evaluate(() => mpStart()); await page.waitForFunction(() => pvp && pvp.coop && running && !laadWacht && vuurAan(), null, { timeout: 120000 }); await page.waitForTimeout(800);
    await page.evaluate(() => {
      const raf = () => new Promise(requestAnimationFrame), d = (t, k) => document.dispatchEvent(new KeyboardEvent(t, { key: k, code: /[0-9]/.test(k) ? 'Digit' + k : 'Key' + k.toUpperCase(), bubbles: true }));
      window.Q = k => MPC_WINKEL.find(q => q.k === k);
      window.P = { raf, klok: async s => { const t = vsKlok; while (vsKlok - t < s) await raf(); },
        toets: async k => { d('keydown', k); await raf(); await raf(); d('keyup', k); await raf(); },
        slok: async () => { await P.toets('c'); const al = vsDrinkT > 0; while (vsDrinkT > 0) await raf(); await raf(); return al; },
        fase: (f, r) => { const C = pvp.coop; for (const q of MPC_LIJSTEN) q.l().length = 0; C.fase = f; C.rij = []; C.klok = 1e9; C.spawnKlok = 1e9; if (r != null) C.ronde = r; if (f === 'golf'){ const o = [].concat(mpcMaak({ k: 'bandiet' }, playerX() - 9 * islotA(), -1, 0))[0]; mpcNaMaak(o, { k: 'bandiet' }, null); o.hp = o.maxHp = 50; o.rust = 99; o.mpRustTot = performance.now() + 1e6; } },
        leeg: () => { P.fase('golf', 1); const C = pvp.coop; vsReset(); kalReset(); for (const k of ['kalgroot', 'kalpunt', 'dauw']) C.koop[k] = false; C.goud = 500; C.inWinkel = false; islot = [null, null, null]; hurt = 0; godMode = true; } };
    });
  };
  page.setDefaultTimeout(120000); await page.goto(url, { timeout: 120000 }); await page.evaluate(() => tlogZet(TLOG.rolKey, 'designer'));
  if (doe('regels')){
  await lobby('dye');
  const A = await page.evaluate(async () => { const u = {}; P.leeg(); u.begin = [kalAan(), kal.n, vsPunMax()]; vsLading = 2; u.vol = [await P.slok(), kal.n];
    u.reeks = []; for (let i = 0; i < 5; i++){ vsLading = 0; const al = await P.slok(); u.reeks.push([al, kal.n, Math.floor(vsLading + 0.01)]); }
    u.balk = [...BALK.find(b => b.id === 'vuurslok').el.classList]; u.tel = BALK.find(b => b.id === 'vuurslok').tel.textContent;
    vsLading = 0.5; const l = vsLading; await P.klok(1.5); u.vanzelf = vsLading - l; return u; });
  meld(A.begin[0] && A.begin[1] === 4 && A.begin[2] === 2, 'begin: 4 slokken en 2 vuurpunten', A.begin); meld(!A.vol[0] && A.vol[1] === 4, 'met vol vuur drinkt hij niet en kost het niets', A.vol);
  meld(JSON.stringify(A.reeks) === '[[true,3,1],[true,2,1],[true,1,1],[true,0,1],[false,0,0]]', 'vier slokken achter elkaar, elk een punt, dan is hij leeg', A.reeks);
  meld(A.balk.includes('dim') && A.tel === '0', 'het vakje C is grijs met 0', [A.balk, A.tel]); meld(A.vanzelf > 0.08 && A.vanzelf < 0.13, 'en vanzelf komt er nog steeds vuur bij', A.vanzelf);
  const B = await page.evaluate(async () => { const u = {}, C = pvp.coop; P.leeg(); vsLading = 0; await P.toets('c'); await P.klok(0.3); hurt = 0.3; await P.raf(); await P.raf(); u.raak = [vsDrinkT, kal.n]; hurt = 0;
    C.inWinkel = true; const g = () => [C.goud, kal.n, kalMax(), vsPunMax()]; kal.n = 4; u.vol = mpcWinkelNiet(Q('vuurdrank')); kal.n = 1; u.volg = ['kalgroot', 'kalpunt', 'dauw'].map(k => mpcWinkelNiet(Q(k)));
    mpcWinkelKoop(Q('vuurdrank')); u.vul = g(); mpcUndo(); u.undo = g(); mpcWinkelKoop(Q('vuurdrank')); kal.n = 3; u.kan = mpcUndoKan(); kal.n = 2; mpcWinkelKoop(Q('kalgroot')); u.groot = g(); mpcUndo(); u.grootUndo = g();
    mpcWinkelKoop(Q('kalgroot')); mpcWinkelKoop(Q('kalpunt')); u.punt = g(); vsLading = 3; mpcUndo(); u.puntUndo = [...g(), vsLading]; mpcWinkelKoop(Q('kalpunt')); C.goud = 500; mpcWinkelKoop(Q('dauw')); u.dauw = [...g(), invLijst().includes('isl_dauw'), invGebruikt()];
    u.heb = ['vuurdrank', 'kalgroot', 'kalpunt', 'dauw'].map(k => mpcWinkelHeb(Q(k))); u.verkoop = mpcVerkoopLijst().map(q => q.k); vsLading = 2; await P.klok(15.5); u.drie = vsLading; return u; });
  meld(B.raak[0] === 0 && B.raak[1] === 4, 'een treffer breekt de slok af en kost er geen', B.raak); meld(/full/.test(B.vol || ''), 'vol: niet te vullen', B.vol);
  meld(B.volg[0] === null && /big belly first/.test(B.volg[1]) && /strong brew first/.test(B.volg[2]), 'de upgrades gaan op volgorde', B.volg);
  meld(B.vul.join() === '495,4,4,2' && B.undo.join() === '500,1,4,2' && B.kan === false, 'bijvullen kost 5, Undo zet hem terug, en niet meer na een slok', B);
  meld(B.groot.join() === '455,6,6,2' && B.grootUndo.join() === '495,2,4,2', 'Big belly: 40 goud, 6 slokken, en Undo', [B.groot, B.grootUndo]); meld(B.punt.join() === '405,6,6,3' && B.puntUndo.join() === '455,6,6,2,2', 'Strong brew: 50 goud, een derde punt, en Undo', [B.punt, B.puntUndo]);
  meld(B.dauw.join() === '440,6,6,3,true,0', 'Dew Gourd: 60 goud, in de tas zonder plek te kosten', B.dauw); meld(B.heb.join() === 'false,true,true,true' && !B.verkoop.length, 'de upgrades zijn Owned, bijvullen niet, en niets is te verkopen', [B.heb, B.verkoop]); meld(B.drie > 2.99, 'het derde punt laadt vanzelf', B.drie);
  const D = await page.evaluate(async () => { const u = {}, C = pvp.coop; P.leeg(); for (const k of ['kalgroot', 'kalpunt', 'dauw']) C.koop[k] = true; kal.n = 0; u.zet = islotKoppel('dauw', 1); await P.raf(); u.staat = islotStaat(1);
    await P.toets('2'); u.een = kal.n; await P.toets('2'); u.twee = kal.n; u.op = islotStaat(1); u.weer = islotKoppel('dauw', 2); P.fase('golf', 2); u.nieuw = islotStaat(2).klaar; kal.n = 4; await P.toets('3'); u.top = kal.n;
    P.fase('golf', 3); kal.n = 6; await P.toets('3'); u.boven = [kal.n, islotStaat(2).klaar]; kal.n = 1; P.fase('wacht'); await P.toets('3'); u.pauze = [kal.n, islotStaat(2).klaar]; return u; });
  meld(D.zet === 'gezet' && D.staat.zien && D.staat.klaar && D.een === 2 && D.twee === 2 && !D.op.klaar && D.op.zien, 'toets 2: twee slokken, een keer per ronde, dan grijs', D); meld(D.weer === 'gezet' && D.nieuw && D.top === 5, 'de volgende ronde weer, en nooit boven de 5', D);
  meld(D.boven[0] === 6 && D.boven[1] && D.pauze[0] === 1 && D.pauze[1], 'zit er al meer in, of is het pauze, dan is hij niet verspild', [D.boven, D.pauze]);
  const E = await page.evaluate(async () => { const u = {}, C = pvp.coop; P.leeg(); kal.n = 1; C.inWinkel = true; const echt = dukaHier; let hier = false; dukaHier = () => hier; await P.klok(0.1); C.inWinkel = false; await P.klok(0.1); u.kivuli = kal.n; kal.n = 1; C.inWinkel = hier = true; await P.klok(0.1); C.inWinkel = false; await P.klok(0.1); u.duka = kal.n; dukaHier = echt;
    kal.n = 2; C.koop.dauw = true; const z = kal.n; mpCoopNieuw(); u.potje = kal.n; const v = pvp.vuur; pvp.vuur = false; u.stok = MPC_WINKEL.filter(q => q.kal).filter(mpcWinkelVoorMij).length; pvp.vuur = v;
    const ep = C.ep, krt = pvp.regels.kaart; C.ep = true; pvp.regels.kaart = 'r0'; u.ep = [kalAan(), Q('vuurdrank') && mpcWinkelVoorMij(Q('vuurdrank'))]; vsLading = 0; vsDrinkKoel = 0; await P.slok(); u.oud = vsDrinkKoel > 18; C.ep = ep; pvp.regels.kaart = krt; return u; });
  meld(E.kivuli === 4 && E.duka === 1, 'was alleen Kivuli er, dan vult hij de kalebas', E); meld(E.potje === 4 && E.stok === 0 && !E.ep[0] && !E.ep[1] && E.oud, 'een nieuw potje begint met 4, een ander wapen ziet niets, en bij Reinier (Elite test) geldt de oude wachttijd', E);
  }
  // ---- Snake Oil van Jeradi: alleen in zijn kistje, voor wat er nu in zit, en een heldere spuw doet 0,25 meer ----
  if (doe('olie')){
    await lobby('dye');
    const O = await page.evaluate(async () => { const u = {}, C = pvp.coop, q = Q('helolie'); P.leeg(); C.ronde = 1; kal.n = 3; u.duka = wkkZichtbaar(q); jerKistOpen(); await P.raf(); u.kist = [jerWaar.slots.filter(Boolean).join(), wkkZichtbaar(q), mpcWinkelPrijs(q)]; return u; });
    meld(!O.duka && O.kist[0] === 'helolie' && O.kist[1] && O.kist[2] === 35, 'alleen in het kistje van Jeradi, 35 goud', O); await page.waitForTimeout(900); await foto('olie_kist');
    const K = await page.evaluate(async () => { const u = {}, C = pvp.coop, q = Q('helolie'); kal.n = 0; u.leeg = mpcWinkelNiet(q); kal.n = 3; mpcWinkelKoop(q); u.koop = [C.goud, kal.n, kal.b, C.koop.helolie, mpcVerkoopLijst().length]; u.weer = mpcWinkelNiet(q); winkelUIDicht();
      mpcWinkelKoop(Q('vuurdrank')); u.vul = [kal.n, kal.b]; P.fase('golf', 2); vsLading = 0; await P.slok(); await P.slok(); u.slok = [kal.n, kal.b, vsHel]; return u; });
    meld(/empty/.test(K.leeg) && K.koop.join() === '465,3,3,,0' && /already/.test(K.weer), 'leeg kan niet, een koop maakt alle 3 de slokken helder, en niet twee keer', K);
    meld(K.vul.join() === '4,3' && K.slok.join() === '2,1,2', 'bijvullen is gewone drank, en de heldere slokken gaan eerst', [K.vul, K.slok]); await page.waitForTimeout(400); await foto('olie_balk');
    if (shots) for (const hel of [0, 2]){ await page.evaluate(async hel => { P.fase('golf', 2); vsReset(); hurt = 0; await P.klok(0.3); vsHel = hel; vsPuntBlast({ t: 2, groot: true }); for (let i = 0; i < 200 && !vfStralen.length; i++) await P.raf(); await P.klok(0.15); }, hel); await foto('olie_spuw_' + hel); if (hel){ await page.evaluate(async () => { for (let i = 0; i < 300 && (vsBlast || vfStralen.length); i++) await P.raf(); vsLading = 2; vsHel = 2; await P.klok(0.3); }); await foto('olie_fakkel'); } await page.evaluate(async () => { for (let i = 0; i < 200 && vsBlast; i++) await P.raf(); }); }
    meld(await page.evaluate(async () => { vsReset(); const a = vaZend().vv.length; vsHel = 1; return a === 3 && vaZend().vv[3] === 1 && vsHelNu(); }), 'met slangenolie druipt de fakkel (OLIE), en dat gaat mee naar teamgenoten');
    const D = await page.evaluate(async () => { const u = {}, tel = async hel => { P.fase('golf', 2); vsReset(); gifFx.length = 0; hurt = 0; vsLading = 2; vsHel = hel; await P.klok(0.2); const L = new Set(), n = gifPlas.length; let plas = 0;
        vsPuntBlast({ t: 2, groot: true }); for (let i = 0; i < 400 && (vsBlast || vfStralen.length); i++){ for (const d of gifFx) if (d.olie && d.olie.spuw) L.add(d); await P.raf(); } const kant = [...L].every(d => Math.sign(d.vx) === facing); await P.klok(1); plas = gifPlas.length; return [L.size, kant, plas]; };
      u.met = await tel(2); u.zonder = await tel(0); u.kleur = vfToonNu() === vfToon(vaSpulNu()[0]);
      vsReset(); gifFx.length = 0; vsHel = 2; vsLading = 2; const F = new Set(); const t = vsKlok; while (vsKlok - t < 6){ await P.raf(); vsLading = 2; vsHel = 2; for (const d of gifFx) if (d.olie && !d.olie.spuw) F.add(d); } u.fakkel = F.size; return u; });
    meld(D.met[0] >= 3 && D.met[1] && D.met[2] > 0 && D.zonder[0] === 0 && D.kleur, 'uit de spuw spatten groene druppels met de vlam mee, zonder olie niet, en het vuur houdt zijn kleur', D);
    meld(D.fakkel >= 2, 'en van de fakkel vallen er af en toe een paar', D.fakkel);
    const V = await page.evaluate(async () => { const u = {}, schade = async (hel, groot) => { P.fase('golf', 2); for (const q of MPC_LIJSTEN) q.l().length = 0; const o = [].concat(mpcMaak({ k: 'bandiet' }, playerX() + (facing === 1 ? 1 : -1) * 1.3 * islotA()))[0]; o.base = ph;
        const echt = vsTref; let s = null; vsTref = (k, x, q) => { if (s === null) s = q.s; return echt(k, x, q); }; vsLading = 2; vsHel = hel; vsGloed = 0; vsPuntBlast({ t: 2, groot }); for (let i = 0; i < 60 && s === null; i++) await P.raf(); const n = [s, vsHel, vsLading]; while (vsBlast) await P.raf(); vsTref = echt; return n; };
      u.klein = await schade(2, false); u.groot = await schade(2, true); u.een = await schade(1, true); u.gewoon = await schade(0, false);
      vsLading = 2; vsHel = 2; onGround = false; ph += 60; vsBackjump(); u.sprong = [vsTerug && vsTerug.hel, vsHel]; vsReset(); u.reset = vsHel; return u; });
    meld(V.klein[0] === 1.25 && V.klein[1] === 1 && V.groot[0] === 2.25 && V.groot[1] === 0 && V.een[0] === 2.25 && V.gewoon[0] === 1, 'klein 1,25 en groot 2,25, zonder olie gewoon 1', V);
    meld(V.sprong.join() === '0.25,1' && V.reset === 0, 'ook de vlam van de backjump', V.sprong);
    const E = await page.evaluate(() => { kal.n = 4; kal.b = 3; const st = [kal.n, kal.d, kal.w, kal.b]; const oud = { ep: { i: 0, door: true }, hel: kal.b, goud: 1, koop: pvp.coop.koop, score: 0, kills: 0, t: 0 }, C = mpCoopNieuw(), k = pvp.regels.kaart; pvp.regels.kaart = 'e0'; const na = kal.b; mpEpNieuw(C, oud, 1); pvp.regels.kaart = k; return [st.length, na, C.ep.tas0.hel]; });
    meld(E.join() === '4,0,3', 'een nieuw potje begint gewoon, het volgende level van een episode houdt ze', E);
  }
  // ---- het water, per kaart: welke fonteintjes komen op, C vult een keer, en bij de ronde zakken ze weg ----
  for (const kaart of ['dye', 'ishmul', 'raid']) if (doe(kaart)){
    await lobby(kaart);
    const W0 = await page.evaluate(async () => { const u = {}, C = pvp.coop; P.leeg(); P.fase('wacht', 3); kal.n = 0; await P.klok(1); u.zonder = kalBron.length; for (const k of ['kalgroot', 'kalpunt', 'dauw']) C.koop[k] = true; await P.klok(1); u.bron = kalBron.map(o => [o.x, o.rijs]); u.x = world; u.vast = kalWater(true).map(b => Math.round(b.x)); u.plat = platsNear ? platsNear(CHAR_H * 0, nowScale()).filter(p => p.water === 'fontein').length : 0; return u; }).catch(e => ({ fout: String(e) }));
    meld(!W0.fout && W0.zonder === 0 && W0.bron.length > 0 && W0.bron.length <= 2 && W0.bron.every(b => b[1] === 1), kaart + ': zonder Dew Gourd niets, ermee hooguit twee fonteintjes', W0);
    const alle = await page.evaluate(() => mpcKaart().dauw);
    if (shots) for (const x of alle){ await page.evaluate(async x => { world = x + 120; ph = terrainH(world); facing = -1; kalBronK = ''; kalBron = []; await P.klok(1.2); }, x); await foto(kaart + '_' + Math.abs(x)); }
    if (shots && kaart === 'raid') { await page.evaluate(async () => { const b = kalWater(true)[0]; world = b.x - 60; ph = 0; facing = 1; await P.klok(0.6); }); await foto('raid_put'); }
    const W1 = await page.evaluate(async () => { const u = {}, C = pvp.coop; const b = kalWater()[0]; world = b.x + 40; ph = terrainH(world); await P.klok(0.2); kal.n = 1; vsLading = 2; u.bij = !!kalWaterBij(); u.al = await P.slok(); u.n = kal.n; vsLading = 0; u.dan = [await P.slok(), kal.n, Math.floor(vsLading + 0.01)]; await P.klok(1); u.weg = kalBron.length;
      P.fase('wacht', 4); kal.n = 0; await P.klok(1); u.weer = kalBron.length > 0 || kalWaterMag(); P.fase('golf', 5); await P.klok(1); u.ronde = kalBron.length; vsLading = 0; kal.n = 2; await P.slok(); u.inRonde = kal.n; return u; });
    meld(W1.bij && W1.al && W1.n === 4 && W1.dan[0] && W1.dan[1] === 3 && W1.dan[2] >= 1 && W1.weg === 0, kaart + ': C bij het water geeft 3 slokken, een keer; daarna drinkt C weer gewoon', W1); meld(W1.weer && W1.ronde === 0 && W1.inRonde === 1, kaart + ': de volgende pauze weer, en in de ronde weg', W1);
  }
  // ---- het beeld: dezelfde kalebas, elke stap luxer, in zijn hand en op het bordje; de eigenschappen blijven staan ----
  if (doe('beeld')){
    await lobby('dye');
    for (const [i, k] of ['', 'kalgroot', 'kalpunt', 'dauw'].entries()){
      const b = await page.evaluate(async ([i, k]) => { if (!i) P.leeg(); P.fase('golf', 2); if (k){ pvp.coop.goud = 100; mpcWinkelKoop(Q(k)); } world = -1000; ph = terrainH(world); vsLading = 0; kal.n = 3; await P.klok(0.2);
        const f = va.data.sets.slok.b.findIndex(b => b.k);
        return { trap: kalTrap(), hand: vaDoek('slok', f)._vaNaam.split('|')[3] || '', winkel: /vuurdrank(_\d)?/.exec(wkkBeeldSrc(Q('vuurdrank')))[0], max: kalMax(), punten: vsPunMax(), lucht: kalDauwKlaar(), r: 0 }; }, [i, k]);
      meld(b.trap === i && b.hand === (i ? String(i) : '') && b.winkel === (i ? 'vuurdrank_' + i : 'vuurdrank'), 'stap ' + i + ': zijn eigen kalebas in de hand en in de winkel', b);
      meld(b.max === (i > 0 ? 6 : 4) && b.punten === (i > 1 ? 3 : 2) && b.lucht === (i > 2), 'stap ' + i + ': wat hij al kon blijft', b); 
      if (shots){ await page.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', bubbles: true }))); await page.waitForFunction(() => vsDrinkT > 0.4, null, { timeout: 5000 }); await foto('hand_' + i); await page.evaluate(() => window.dispatchEvent(new KeyboardEvent('keyup', { key: 'c', bubbles: true }))); await page.waitForTimeout(900); await foto('riem_' + i); }
    }
    meld(await page.waitForFunction(() => [...va.soort.keys()].filter(k => !k.endsWith('|')).length === 1, null, { timeout: 40000 }).then(() => true, () => false), 'de beelden van de vorige stappen zijn opgeruimd');
  }
  if (doe('kamer')){
    await lobby('dye'); await page.evaluate(() => { P.leeg(); const C = pvp.coop; for (const l of MPC_LIJSTEN) l.l().length = 0; C.goud = 160; kal.n = 1; mpcWinkelIn(false); }); await page.waitForFunction(() => pvp.coop.inWinkel && winkelKlaar(), null, { timeout: 60000 }); await page.waitForTimeout(3500);
    await page.evaluate(() => { world = MPC_WINKEL_KAMER.toonbank + 40; onGround = true; jump = null; winkelUIOpen(); }); await page.waitForFunction(() => wkkAan(), null, { timeout: 30000 }); await page.waitForTimeout(1200);
    const naar = (k, u) => page.evaluate(([k, u]) => { const c = wkkCats().findIndex(c => c.k === 'torch'), i = wkkLijst('torch').findIndex(e => e.q.k === k); wkkKies(c, i, u ? Q(u) : undefined); return [c, i, wkkUpgrades(Q(k)).length]; }, [k, u]);
    await naar('vuurdrank'); await page.waitForTimeout(900); const w = await naar('vuurdrank'); await foto('winkel'); meld(w[0] >= 0 && w[1] >= 0 && w[2] === 3, 'hij ligt op het bordje Torch met drie upgrades', w);
    meld(await page.evaluate(() => document.getElementById('wkkkoop').textContent === 'Refill'), 'de knop heet Refill'); await page.evaluate(() => wkkKoop()); await page.waitForTimeout(400); meld(await page.evaluate(() => pvp.coop.goud === 155 && kal.n === 4), 'gevuld voor 5 goud'); await foto('winkel_gevuld');
    await naar('vuurdrank', 'kalgroot'); await page.waitForTimeout(400); await page.evaluate(() => wkkKoop()); await page.waitForTimeout(400); meld(await page.evaluate(() => pvp.coop.goud === 115 && kal.n === 6), 'Big belly gekocht'); await naar('vuurdrank', 'dauw'); await page.waitForTimeout(400); await foto('winkel_dauw');
    await page.evaluate(() => { for (const k of ['kalpunt', 'dauw']) pvp.coop.koop[k] = true; winkelUIDicht(); }); await page.waitForTimeout(500); await page.evaluate(() => { invUIOpen(); invKeus = invLijst().indexOf('isl_dauw'); invUIToon(); }).catch(e => meld(false, 'tas ' + e)); await page.waitForTimeout(700); await foto('tas');
  }
  await browser.close(); srv.close(); console.log(mis ? mis + ' fout' : 'alles goed'); process.exit(mis ? 1 : 0);
});
