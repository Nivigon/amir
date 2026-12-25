// Ilúvatar torch (ILUVATAR): levens winnen met de fakkel, in City Survival met de echte lobby en met echte kills. Kopen, verkopen en een fakkel tegelijk, de
// knikkerzak, de kills per ronde, wat wel en niet telt, de klok en wanneer hij stilstaat, een treffer (ook een halve en een dubbele), verdienen, glijden, volle
// levens, doodgaan en opstaan, een nieuw potje, de stokken, de tester-log en de sandboxknop. Co-op zit in tools/mptest.js --vuur host,gast --deel winkel.
// node tools/iluvatar_test.js [--deel regels|beeld|sandbox] [--shots map]      Exitcode 1 bij een misser. Afdrukken op dubbele scherpte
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
  const foto = async n => { if (shots) await page.screenshot({ path: path.join(shots, 'iluvatar_' + n + '.png') }); };
  const start = async () => {
    await page.evaluate(() => mpStart()); await page.waitForFunction(() => pvp && pvp.coop && running && !laadWacht && vuurAan(), null, { timeout: 120000 }); await page.waitForTimeout(1000); await gereed();
  };
  // de hulpjes in de pagina: P.leeg (niemand op straat, de klok kan lopen), P.kill (een echte vijand sterft aan een treffer van deze bron), P.klok (n s speltijd)
  const gereed = () => page.evaluate(() => {
    const raf = () => new Promise(requestAnimationFrame);
    window.Q = k => MPC_WINKEL.find(q => q.k === k);
    window.P = { raf,
      maak: (hp = 0.1, ver = 3) => { const sp = { k: 'bandiet', hard: false }, o = [].concat(mpcMaak(sp, playerX() - ver * islotA(), -1, ph))[0]; mpcNaMaak(o, sp, null); o.x = playerX() - ver * islotA(); o.base = ph; o.hp = o.maxHp = hp; o.rust = 99; o.mpRustTot = performance.now() + 1e6; return o; },
      leeg: () => { for (const q of MPC_LIJSTEN) q.l().length = 0; vsReset(); const C = pvp.coop; C.fase = 'golf'; C.rij = []; C.spawnKlok = 1e9; C.ronde = 1; C.goud = 500; hurt = 0; invuln = 0; godMode = false; knock = 0; lives = pvp.levens; pvpPlaats(); ilvReset(); for (const k of ['zwarefakkel', 'iluvatar']) C.koop[k] = false; P.stil = P.maak(50, 6); },   // stil: iemand die blijft leven, anders is de ronde om
      kill: (bron = 'fakkel.tik') => { const o = P.maak(); vsMet(bron, () => vsTref('bandieten', o, { s: 1, kt: -1, kn: 0 })); return !mpcLeeft(o); },
      raak: v => { ardhiZakken.iluvatar = [v]; },
      komt: () => { P.raak(true); P.kill(); return ilv && ilv.st; },
      klok: async s => { const t = vsKlok; while (vsKlok - t < s) await raf(); },
      klap: async n => { invuln = 0; hurt = 0; hurtPlayer(true, n); hurt = 0; knock = 0; },
      eff: k => tlog.potje && tlog.potje.effect[k] || 0 };
  });
  page.setDefaultTimeout(120000); await page.goto(url, { timeout: 120000 }); await page.waitForFunction(() => typeof mpSoloOpen === 'function');
  await page.evaluate(() => tlogZet(TLOG.rolKey, 'designer')); await page.reload(); await page.waitForFunction(() => typeof mpSoloOpen === 'function'); await page.waitForTimeout(1200);
  if (doe('regels') || doe('beeld')){
  await page.evaluate(() => mpSoloOpen()); await page.waitForTimeout(400);
  await page.evaluate(() => mpWijzig(() => { pvp.inst.modus = 'coop'; pvp.inst.kaart = 'raid'; })); await page.click('#mpwpvuur');
  await page.waitForFunction(() => va && va.klaar && vfKan('vlam'), null, { timeout: 60000 }); await start();
  }
  if (doe('regels')){
  // ---- de winkel ----
  const W = await page.evaluate(() => { const C = pvp.coop, u = {}; P.leeg(); C.inWinkel = true; const g = () => [C.goud, !!C.koop.iluvatar, vaFakkelNu()];
    u.zonder = (P.raak(true), C.inWinkel = false, P.kill(), C.inWinkel = true, [ilv, ardhiZakken.iluvatar.length]);
    mpcWinkelKoop(Q('iluvatar')); u.koop = g(); u.dubbel = mpcWinkelNiet(Q('iluvatar')); u.ander = mpcWinkelNiet(Q('zwarefakkel')); mpcUndo(); u.undo = g();
    mpcWinkelKoop(Q('zwarefakkel')); u.terug = mpcWinkelNiet(Q('iluvatar')); u.zwaar = vaFakkelNu(); mpcVerkoop(Q('zwarefakkel')); C.goud = 500; mpcWinkelKoop(Q('iluvatar')); u.wissel = g(); mpcVerkoop(Q('iluvatar')); u.verkoop = g(); C.inWinkel = false;
    u.schade = [VS.punten.tik.schade, vsZwaar()]; u.tekst = Q('iluvatar').uitleg; const v = pvp.vuur; pvp.vuur = false; u.stok = mpcWinkelVoorMij(Q('iluvatar')); u.stokAan = (C.koop.iluvatar = true, ilvAan()); C.koop.iluvatar = false; pvp.vuur = v; return u; });
  meld(JSON.stringify(W.koop) === '[460,true,"w"]' && JSON.stringify(W.undo) === '[500,false,""]' && /already/.test(W.dubbel), '40 goud, een keer, en Undo geeft hem terug', W);
  meld(W.ander === 'You chose Ilúvatar torch.' && W.terug === 'You chose Heavy torch.' && W.zwaar === 'z' && W.wissel[2] === 'w', 'een fakkel tegelijk: wisselen kan na verkopen', W); meld(W.verkoop[0] === 476 && !W.verkoop[1], 'verkopen geeft 16 goud', W.verkoop);
  meld(W.zonder[0] === null && W.zonder[1] === 1, 'zonder deze fakkel gebeurt er niets', W.zonder); meld(!W.stok && !W.stokAan, 'de stokken zien hem niet en merken niets');
  // ---- de zak, de kills per ronde, en wat telt ----
  const Z = await page.evaluate(async () => { const u = {}, C = pvp.coop; P.leeg(); C.koop.iluvatar = true; const e0 = P.eff('iluvatarKomt'); let n = 0;
    for (let i = 0; i < 150; i++){ ilvKill('fakkel.klap'); if (ilv){ n++; ilv = null; } } u.zak = n; u.log = P.eff('iluvatarKomt') - e0;
    u.doel = [1, 5, 6, 10, 11, 25].map(r => { C.ronde = r; return ilvDoel(); }); C.ronde = 1;
    u.wel = {}; for (const b of ['fakkel.tik', 'fakkel.klap', 'vuur.klein', 'vuur.groot', 'vuur.sprong', 'vuur.grond']){ ilv = null; P.raak(true); const k = P.kill(b); u.wel[b] = k && !!ilv; }
    u.niet = {}; for (const b of ['bones', 'fangs', 'gif', 'anders']){ ilv = null; P.raak(true); const o = P.maak(); tlogVia = b; try { tlogKill(o); } finally { tlogVia = null; } u.niet[b] = ilv; }
    { ilv = null; P.raak(true); const o = P.maak(); tlogKill(o); u.val = ilv; }
    // het vuur op de grond, en een echte tik met de toets
    { ilv = null; P.raak(true); const o = P.maak(0.1, 1.2); vsKoolZet(-1, ph, { van: 0.1, tot: 3, duur: 6 }); for (let i = 0; i < 300 && !ilv; i++) await P.raf(); u.grond = [mpcLeeft(o), ilv && ilv.st]; }
    { vsReset(); ilv = null; P.raak(true); facing = -1; const o = P.maak(0.5, 0.75); await P.klok(0.3); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', bubbles: true })); await P.raf(); window.dispatchEvent(new KeyboardEvent('keyup', { key: 'f', bubbles: true })); for (let i = 0; i < 200 && !ilv; i++) await P.raf(); u.toets = [mpcLeeft(o), ilv && ilv.st, ilv && ilv.n, ilv && ilv.doel]; }
    // een tegelijk: zolang er een is trekt een kill geen knikker
    P.raak(true); const z = ardhiZakken.iluvatar.length; P.kill(); u.een = [z === ardhiZakken.iluvatar.length, ilv.n]; C.ronde = 11; u.vastDoel = ilv.doel; C.ronde = 1; return u; });
  meld(Z.zak === 10 && Z.log === 10, 'de knikkerzak: 10 van de 150 kills, precies 1 op 15', Z); meld(JSON.stringify(Z.doel) === '[3,3,4,4,5,5]', '3 kills tot en met ronde 5, 4 tot en met ronde 10, dan 5', Z.doel);
  meld(Object.values(Z.wel).every(Boolean), 'tik, klap, spuw, backjump en grondvuur tellen', Z.wel); meld(Object.values(Z.niet).every(v => v === null) && Z.val === null, 'items, gif en een val niet', Z.niet);
  meld(!Z.grond[0] && Z.grond[1] === 'klok', 'een vijand die echt in het vuur op de grond sterft telt', Z.grond); meld(JSON.stringify(Z.toets) === '[false,"klok",0,3]', 'een echte tik: hij komt, en die kill telt zelf niet mee', Z.toets); meld(Z.een[0] && Z.een[1] === 1 && Z.vastDoel === 3, 'een tegelijk, geen knikker, en het aantal ligt vast als de ronde verder is', Z);
  // ---- de klok ----
  const K = await page.evaluate(async () => { const u = {}, C = pvp.coop; P.leeg(); C.koop.iluvatar = true; P.komt(); let t = ilv.t; u.begin = t; await P.klok(1); u.loopt = +(t - ilv.t).toFixed(2);
    for (const f of ['wacht', 'naarWinkel']){ C.fase = f; C.klok = 1e9; t = ilv.t; await P.klok(0.4); u[f] = t - ilv.t; } C.fase = 'golf'; C.inWinkel = true; t = ilv.t; await P.klok(0.4); u.winkel = t - ilv.t; C.inWinkel = false; C.fase = 'golf';
    mpcVolgendeRonde(); u.ronde = !!ilv; C.klok = 1e9; C.fase = 'golf'; t = ilv.t; await P.klok(0.3); u.verder = t - ilv.t > 0.2; const e0 = P.eff('iluvatarUit'), l = lives; ilv.t = 0.2; await P.klok(0.5); u.uit = [ilv, P.eff('iluvatarUit') - e0, lives === l]; return u; });
  meld(K.begin === 20 && Math.abs(K.loopt - 1) < 0.06, '20 s, en de klok loopt gelijk met het spel', K); meld(!K.wacht && !K.naarWinkel && !K.winkel, 'hij staat stil tussen de rondes en in de winkel', K); meld(K.ronde && K.verder, 'een nieuwe ronde: hij blijft en loopt verder', K); meld(K.uit[0] === null && K.uit[1] === 1 && K.uit[2], 'de tijd om: weg, zonder dat het een leven kost', K.uit);
  // ---- treffers ----
  const T = await page.evaluate(async () => { const u = {}, C = pvp.coop; P.leeg(); C.koop.iluvatar = true; for (const n of [0.25, 0.5, 1, 1.5, 2]){ lives = 3; ilv = null; P.komt(); const e0 = P.eff('iluvatarOp'); await P.klap(n); u['s' + n] = [lives, ilv, P.eff('iluvatarOp') - e0, invuln > 1]; }
    lives = 3; await P.klap(0.5); u.zonder = lives; lives = 0.5; P.komt(); await P.klap(1); u.laatste = [lives, dead]; lives = 3; P.komt(); C.koop.amulet = 3; const r = Math.random; Math.random = () => 0; await P.klap(1); Math.random = r; C.koop.amulet = 0; u.gris = [lives, !!ilv];
    ilv = null; P.komt(); invuln = 0; const f = { x: playerX() + 100, state: 'aanval', base: ph, hp: 1, frame: 0 }; fosforBijt(f); u.fosfor = [lives, ilv]; amirSteen = 0; hurt = 0;
    P.komt(); const w = mpcWissel; mpcWissel = { p: 1 }; const rest = ilvVang(1); mpcWissel = w; u.gast = [rest, !!ilv]; return u; });
  meld(['s0.25', 's0.5', 's1'].every(k => JSON.stringify(T[k]) === '[3,null,1,true]'), 'een kwart, een halve en een hele treffer: het paarse leven weg, de echte heel', T); meld(T['s1.5'][0] === 2.5 && T.s2[0] === 2, 'meer dan een leven: de rest gaat van de echte levens af', T); meld(T.zonder === 2.5, 'zonder paars leven kost een treffer gewoon', T.zonder);
  meld(T.laatste[0] === 0.5 && !T.laatste[1], 'met je laatste halve leven redt het je', T.laatste); meld(T.gris[0] === 3 && T.gris[1], 'vangt de Gris-gris de klap, dan blijft het paarse leven', T.gris); meld(T.fosfor[0] === 3 && T.fosfor[1] === null, 'ook de beet van de fosforslang', T.fosfor); meld(T.gast[0] === 1 && T.gast[1], 'denkt de host voor een gast, dan blijft het zijne heel', T.gast);
  // ---- verdienen, glijden, en volle levens ----
  const G = await page.evaluate(async () => { const u = {}, C = pvp.coop; P.leeg(); C.koop.iluvatar = true; lives = 1; P.komt(); const e0 = P.eff('iluvatarVerdiend'), l0 = P.eff('iluvatarLeven'); P.kill(); P.kill('vuur.klein'); u.twee = [ilv.st, ilv.n]; P.kill('vuur.grond'); u.drie = ilv.st; await P.raf(); await P.raf(); u.glijdt = [ilv.st, lives]; await P.klok(0.5); u.onderweg = lives; await P.klok(0.6); u.binnen = [ilv, lives, P.eff('iluvatarVerdiend') - e0, P.eff('iluvatarLeven') - l0];
    lives = 3; P.komt(); for (let i = 0; i < 3; i++) P.kill(); await P.klok(1.5); u.vol = [ilv.st, lives]; await P.klok(1); u.geenKlok = ilv.st; lives = 2.5; await P.klok(0.3); u.half = ilv.st; lives = 1.5; await P.klok(1.2); u.anderhalf = [ilv, lives];
    lives = 3; P.komt(); for (let i = 0; i < 3; i++) P.kill(); await P.klok(0.2); const v0 = P.eff('iluvatarOpVast'); await P.klap(1); u.opVast = [lives, ilv, P.eff('iluvatarOpVast') - v0];
    lives = 1; P.komt(); for (let i = 0; i < 3; i++) P.kill(); await P.klok(0.3); await P.klap(1); u.opGlij = [lives, ilv]; lives = 2; P.komt(); for (let i = 0; i < 3; i++) P.kill(); await P.klok(0.3); lives = 3; await P.klok(1.2); u.kalebas = [ilv && ilv.st, lives, levensStart()]; ilv = null; return u; });
  meld(G.twee[0] === 'klok' && G.twee[1] === 2 && G.drie === 'vast', 'na 3 kills is het verdiend', G); meld(G.glijdt[0] === 'glij' && G.glijdt[1] === 1 && G.onderweg === 1 && G.binnen[0] === null && G.binnen[1] === 2 && G.binnen[2] === 1 && G.binnen[3] === 1, 'het glijdt naar het lege vakje en is pas daar een echt leven', G);
  meld(G.vol[0] === 'vast' && G.vol[1] === 3 && G.geenKlok === 'vast', 'met volle levens wacht het paars, zonder klok, en het maximum blijft 3', G); meld(G.half === 'vast', 'een half leeg vakje is nog geen leeg vakje', G.half); meld(G.anderhalf[0] === null && G.anderhalf[1] === 2.5, 'met een leeg vakje glijdt het alsnog', G.anderhalf);
  meld(G.opVast[0] === 3 && G.opVast[1] === null && G.opVast[2] === 1, 'een treffer eet ook het verdiende leven eerst', G.opVast); meld(G.opGlij[0] === 1 && G.opGlij[1] === null, 'en onderweg ook', G.opGlij); meld(G.kalebas[0] === 'vast' && G.kalebas[1] === 3 && G.kalebas[2] === 3, 'was een kalebas het vakje voor, dan blijft het paars: nooit boven het maximum', G.kalebas);
  // ---- verkopen, een val, doodgaan, opstaan en terugkomen ----
  const D = await page.evaluate(async () => { const u = {}, C = pvp.coop; P.leeg(); C.koop.iluvatar = true; P.komt(); C.inWinkel = true; mpcVerkoop(Q('iluvatar')); await P.klok(0.2); mpcUndo(); await P.klok(0.1); u.terugkoop = !!ilv; mpcVerkoop(Q('iluvatar')); C.inWinkel = false; await P.klok(0.2); u.verkocht = ilv;
    C.koop.iluvatar = true; P.komt(); const e0 = P.eff('iluvatarKwijt'); zhCarry = 1; C.koop.phoenix = 1; const z = ardhiZakken.iluvatar; dead = false; lives = 0; amirSterf(true); await P.raf(); await P.raf(); u.dood = [ilv, dead]; const t0 = performance.now(); while (dead && performance.now() - t0 < 25000) await P.raf(); u.op = [dead, lives, ilv, ilvAan()]; godMode = false; invuln = 0; P.komt(); for (let i = 0; i < 3; i++) P.kill(); await P.klok(1.2); u.na = lives; return u; });
  meld(D.terugkoop && D.verkocht === null, 'verkocht: het paarse leven is weg zodra je de winkel uit gaat, terugkopen kan', D); meld(D.dood[0] === null, 'dood: weg', D.dood); meld(D.op[0] === false && D.op[1] === 1 && D.op[2] === null && D.op[3] && D.na === 2, 'na de Phoenix Seed begint het leeg, en werkt het weer', D);
  const N = await page.evaluate(async () => { P.leeg(); pvp.coop.koop.iluvatar = true; P.komt(); zhCarry = bnCarry = 0; godMode = false; invuln = 0; hurt = 0; for (const q of MPC_LIJSTEN) q.l().length = 0; lives = 0; amirSterf(true); });
  await page.waitForFunction(() => document.getElementById('mpeind').classList.contains('on'), null, { timeout: 60000 }); await page.evaluate(() => mpCoopOpnieuw()); await page.waitForFunction(() => pvp.coop.fase !== 'uit' && running && !laadWacht && !dead && vuurAan(), null, { timeout: 60000 });
  meld(await page.evaluate(() => ilv === null && !ilvAan() && !ardhiZakken.iluvatar && !vaFakkelNu()), 'een nieuw potje begint leeg, met de gewone fakkel');
  }
  if (doe('beeld')){
  // ---- het beeld: de balk blijft staan, de fakkel is wit, en de afdrukken ----
  const B = await page.evaluate(async () => { const u = {}, C = pvp.coop; P.leeg(); const balk = async () => { const oud = spelerBalk; let a = null; spelerBalk = (...q) => { a = [q[0], q[1], q[3]].map(v => Math.round(v)); return oud(...q); }; await P.raf(); await P.raf(); spelerBalk = oud; return JSON.stringify(a); };
    const kleur = () => { const c = vaDoek('rust', 0), J = va.data, e = J.sets.rust.b[0].f, g = c.getContext('2d', { willReadFrequently: true }), I = J.items['fakkel_' + e[3]], p = g.getImageData(Math.max(0, (e[0] - I.w) * VA_K), Math.max(0, (e[1] - I.h) * VA_K), 2 * I.w * VA_K, 2 * I.h * VA_K).data; let wit = 0; for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 200 && Math.min(p[i], p[i + 1], p[i + 2]) > 200) wit++; return [c._vaNaam, wit]; };
    facing = -1; await P.klok(1); u.kleur0 = kleur(); C.koop.iluvatar = true; await P.klok(0.4); u.kleur = kleur(); u.balk0 = await balk(); P.komt(); await P.klok(0.1); u.balk1 = await balk(); u.van = [vaVan('vuur|rust|0|w').zwaar, vaVan('vuur|rust|0|z').zwaar, vaVan('vuur|rust|0').zwaar]; ilv = null; return u; });
  meld(B.balk0 === B.balk1, 'de levensbalk blijft precies staan', B); meld(/\|w$/.test(B.kleur[0]) && B.kleur[1] > B.kleur0[1] + 200 && B.van.join() === 'w,z,', 'de fakkel is wit, en een teamgenoot krijgt dat mee', B);
  const stil = v => page.evaluate(v => { paused = v; }, v);
  const plaat = async (n, voor) => { await page.evaluate(voor); await page.waitForTimeout(150); if (shots){ await foto(n); } };
  if (shots){
    await page.evaluate(async () => { P.leeg(); pvp.coop.koop.iluvatar = true; P.stil.x = playerX() - 1.6 * islotA(); facing = -1; await P.klok(1); }); await foto('fakkel');
    const los = async (n, f) => { await page.evaluate(f); await foto(n); await stil(false); };
    await los('klok_begin', async () => { lives = 2; pvp.coop.ronde = 1; P.komt(); await P.klok(1.5); P.kill(); await P.klok(0.3); paused = true; await P.raf(); });
    await los('klok_ronde11', async () => { ilv = null; pvp.coop.ronde = 11; P.komt(); for (let i = 0; i < 3; i++) P.kill(); ilv.t = 11; await P.klok(0.5); paused = true; await P.raf(); });
    await los('klok_haast', async () => { ilv.t = 3; await P.klok(0.5); paused = true; await P.raf(); });
    await los('verdiend_vol', async () => { pvp.coop.ronde = 1; lives = 3; ilv = null; P.komt(); for (let i = 0; i < 3; i++) P.kill(); await P.klok(0.6); paused = true; await P.raf(); });
    for (const [n, t] of [['glij_1', 0.2], ['glij_2', 0.45], ['glij_3', 0.75]]) await page.evaluate(async t => { ilvFx.length = 0; lives = 1; ilv = { st: 'glij', t: 0, n: 3, doel: 3, op: 1 }; while (ilv && ilv.t < t) await P.raf(); paused = true; await P.raf(); }, t).then(() => foto(n)).then(() => stil(false));
    await los('geland', async () => { while (ilv) await P.raf(); await P.klok(0.12); paused = true; await P.raf(); });
    await los('opgegeten', async () => { lives = 2; P.komt(); await P.klok(0.4); await P.klap(1); await P.klok(0.15); paused = true; await P.raf(); });
    await los('zeven_levens', async () => { pvp.levens = 7; lives = 5; ilv = null; P.komt(); await P.klok(0.6); paused = true; await P.raf(); }); await page.evaluate(() => { pvp.levens = 3; lives = 3; ilv = null; });
  }
  // ---- de winkelkamer ----
  await page.evaluate(() => { const C = pvp.coop; for (const l of MPC_LIJSTEN) l.l().length = 0; for (const k of ['iluvatar', 'zwarefakkel']) C.koop[k] = false; C.goud = 160; mpcWinkelIn(false); }); await page.waitForFunction(() => pvp.coop.inWinkel && winkelKlaar(), null, { timeout: 60000 }); await page.waitForTimeout(3500);
  await page.evaluate(() => { world = MPC_WINKEL_KAMER.toonbank + 40; onGround = true; jump = null; winkelUIOpen(); }); await page.waitForFunction(() => wkkAan(), null, { timeout: 30000 }); await page.waitForTimeout(1200);
  const naar = k => page.evaluate(k => { const c = wkkCats().findIndex(c => c.k === 'torch'), i = wkkLijst('torch').findIndex(e => e.q.k === k); wkkKies(c, i); return [c, i, imgReady(wkkImg(wkkBeeldSrc(MPC_WINKEL.find(q => q.k === k))))]; }, k);
  await naar('iluvatar'); await page.waitForTimeout(900); const w = await naar('iluvatar'); await foto('winkel'); meld(w[0] >= 0 && w[1] >= 0 && w[2], 'hij ligt op het bordje Torch, met zijn plaatje', w);
  await page.evaluate(() => wkkKoop()); await page.waitForTimeout(500); meld(await page.evaluate(() => pvp.coop.koop.iluvatar === true && pvp.coop.goud === 120), 'gekocht in de kamer'); await foto('winkel_gekocht'); await naar('zwarefakkel'); await page.waitForTimeout(500); await foto('winkel_zwaar');
  await page.evaluate(() => { winkelUIDicht(); mpcWinkelUit(); });
  meld(await page.evaluate(() => filterTraagTot === 0), 'geen trage filters');
  }
  if (doe('sandbox')){
  await page.reload(); await page.waitForFunction(() => typeof startSandbox === 'function'); await page.waitForTimeout(1500); await page.evaluate(() => startSandbox()); await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.evaluate(() => { document.getElementById('sbvuur').click(); document.getElementById('sbvuurzwaar').click(); document.getElementById('sbvuurilu').click(); }); await page.waitForFunction(() => vuurAan(), null, { timeout: 60000 });
  const S = await page.evaluate(async () => { const raf = () => new Promise(requestAnimationFrame), u = { knop: document.getElementById('sbvuurilu').textContent, zwaar: sbVuurZwaar, fakkel: vaFakkelNu(), kit: sbVuurKit };
    for (const q of MPC_LIJSTEN) q.l().length = 0; const kill = () => { sbSpawn('bandiet', -1, playerX() - 2 * islotA()); const o = bandieten.at(-1); o.hp = 0.1; vsMet('fakkel.tik', () => vsTref('bandieten', o, { s: 1, kt: -1, kn: 0 })); };
    let n = 0; while (!ilv && n < 6){ kill(); n++; } u.na = n; u.doel = ilv && ilv.doel; let b = 0; const oud = spelerBalk; spelerBalk = (...q) => { b++; return oud(...q); }; await raf(); await raf(); spelerBalk = oud; u.balk = b > 0;
    invuln = 0; hurtPlayer(true, 1); u.klap = [lives, ilv]; for (let i = 0; i < 5; i++){ invuln = 0; hurt = 0; hurtPlayer(true, 1); } u.leeft = [lives, dead]; hurt = 0; knock = 0; n = 0; while (!ilv && n++ < 6) kill(); for (let i = 0; i < 3; i++) kill(); const t = vsKlok; while (vsKlok - t < 1.3) await raf(); u.erbij = lives; return u; });
  meld(S.knop === 'Ilúvatar: aan' && !S.zwaar && S.fakkel === 'w' && S.kit === 'bash', 'de sandboxknop: de witte fakkel, en de zware gaat uit', S); meld(S.na <= 3 && S.doel === 3 && S.balk, 'binnen 3 kills komt hij, met de levensbalk in beeld', S); meld(S.klap[0] === 3 && S.klap[1] === null && S.leeft[0] === 1 && !S.leeft[1] && S.erbij === 2, 'treffers tellen, dood ga je niet, en een verdiend leven komt erbij', S);
  await foto('sandbox'); await page.evaluate(() => document.getElementById('sbvuurzwaar').click()); meld(await page.evaluate(() => !sbVuurIlu && vaFakkelNu() === 'z'), 'de zware aan zet Ilúvatar uit');
  }
  await browser.close(); srv.close(); console.log(mis ? mis + ' misser(s)' : 'alles goed'); process.exit(mis ? 1 : 0);
});
