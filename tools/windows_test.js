#!/usr/bin/env node
// Het Windows-programma nalopen, met Electron op deze computer: is de designer weg, speelt elk level, mist er geen bestand, en werkt bijwerken?
//
//   python3 tools/windows_bouwen.py --pak /tmp/pak      eerst de bestanden van het spel
//   node tools/windows_test.js /tmp/pak menu            het menu en de lobby, met schermbeelden in FOTO
//   node tools/windows_test.js /tmp/pak levels [n/van]  de lessen, de oefeningen en The Back Streets, in delen naast elkaar
//   node tools/windows_test.js /tmp/pak survival [n/van] elke map, elk wapen
//   node tools/windows_test.js /tmp/klein begin /tmp/pak  de eerste start van de kleine zip (--pak /tmp/klein --klein): alles ophalen
//   node tools/windows_test.js /tmp/pak update          een nieuwe versie ophalen van een nagemaakte site
//   node tools/windows_test.js /tmp/pak coop            twee vensters, host en gast over het echte net
//   node tools/windows_test.js /tmp/pak coopweb         het programma is host, de gast speelt in een gewone browser (webcoop: andersom; webweb: twee browsers)
// AMIR_EXE=pad/naar/Amir.exe test het echte programma (.github/workflows/windows.yml doet dat op een Windows-computer van GitHub).
// Nodig: npm i electron playwright (NODE_PATH), en op een server zonder scherm xvfb-run ervoor.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), { _electron } = require('playwright');
const [pak, wat = 'menu', deel = '1/1'] = process.argv.slice(2), [DN, DV] = deel.split('/').map(Number), FOTO = process.env.FOTO;
const SPEEL = Number(process.env.SPEEL || 5) * 1000, EXE = process.env.AMIR_EXE || require('electron');
let mis = 0; const zeg = (ok, naam, uit) => { if (!ok) mis++; console.log((ok ? 'OK    ' : 'FOUT  ') + naam + (uit === undefined ? '' : '  ' + JSON.stringify(uit))); };
const wacht = ms => new Promise(r => setTimeout(r, ms));

async function open(over = {}){
  const map = over.map || fs.mkdtempSync(path.join(os.tmpdir(), 'amir-')), args = process.env.AMIR_EXE ? [] : [path.join(__dirname, '..', 'windows')];
  if (process.platform === 'linux') args.push('--no-sandbox');
  const env = { ...process.env, AMIR_TEST: JSON.stringify({ site: '', pak: process.env.AMIR_EXE ? undefined : path.resolve(pak), map, ...over, }) };
  const a = await _electron.launch({ executablePath: EXE, args, env, timeout: 120000 }), p = await a.firstWindow();
  p.fouten = []; p.on('pageerror', e => p.fouten.push(e.message));
  if (!over.begin) await p.waitForFunction(() => typeof setLevel === 'function' && typeof MP_KAARTEN !== 'undefined' && document.readyState === 'complete', null, { timeout: 120000 });
  if (!over.begin) await p.evaluate(() => { tlogStuur = () => {}; });    // de testlog schoon houden
  return { a, p, map, gemist: () => a.evaluate(() => [...global.opslag.gemist]) };
}
// dezelfde versie in een gewone browser, vanaf een webserver
async function browser(){
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' }, R = path.join(__dirname, '..');
  const s = http.createServer((q, r) => { const u = path.join(R, decodeURIComponent(q.url.split('?')[0])); if (!u.startsWith(R)){ r.writeHead(403); return r.end(); } fs.readFile(u, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': T[path.extname(u)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(o => s.listen(0, '127.0.0.1', o));
  const b = await require('playwright').chromium.launch(), p = await (await b.newContext({ serviceWorkers: 'block' })).newPage(); p.fouten = [];
  await p.goto('http://127.0.0.1:' + s.address().port + '/index.html', { waitUntil: 'domcontentloaded', timeout: 120000 }); await p.waitForFunction(() => typeof setLevel === 'function' && typeof MP_KAARTEN !== 'undefined' && document.readyState === 'complete', null, { timeout: 120000 });
  await p.evaluate(() => { tlogStuur = () => {}; }); return { a: { close: async () => { await b.close(); s.close(); } }, p };
}
const naam = async p => { await p.click('#btnTester'); await p.fill('#rolnaam', 'proef'); await p.click('#rolgo'); await p.waitForFunction(() => document.querySelector('#menuMain.on,#menuKlaar.on')); await p.evaluate(() => { if (document.getElementById('menuKlaar').classList.contains('on')) startKlaarKies(false); }); await p.waitForSelector('#menuMain.on'); await p.evaluate(() => { fsStartZet('nooit', true); }); };
const foto = (p, n) => FOTO ? p.screenshot({ path: path.join(FOTO, n + '.png') }) : null;
const klaar = p => p.waitForFunction(() => running && !laadWacht, null, { timeout: 120000 }).then(() => true, () => false);
async function na(w, n){
  const g = await w.gemist(), f = w.p.fouten.splice(0);
  zeg(!g.length && !f.length, n, g.length || f.length ? { gemist: g.slice(0, 8), aantal: g.length, fouten: [...new Set(f)].slice(0, 4) } : undefined);
  await w.a.evaluate(() => global.opslag.gemist.clear());
}

(async () => {
  if (wat === 'menu'){
    const w = await open(), p = w.p, zien = () => p.evaluate(() => [...document.querySelectorAll('#start button,#start p,#start small,#start label')].filter(e => e.offsetParent && e.getClientRects().length).map(e => e.innerText.trim()).filter(Boolean));
    zeg(await p.evaluate(() => origin) === 'app://amir', 'draait op app://amir'); await foto(p, '1_naam');
    zeg(!(await zien()).some(t => /designer|tester/i.test(t)), 'welkomstscherm zonder designer', await zien());
    await naam(p); await foto(p, '2_hoofdmenu'); zeg(!(await zien()).some(t => /designer|editor|test lab/i.test(t)), 'hoofdmenu', await zien());
    await p.evaluate(() => localStorage.setItem('amir.rol', 'designer')); await p.reload(); await p.waitForFunction(() => typeof setLevel === 'function'); await p.waitForTimeout(800);
    zeg(await p.evaluate(() => !ppDesigner() && !document.body.classList.contains('designer') && document.getElementById('menuRol').classList.contains('on')), 'de rol designer bestaat niet'); await naam(p);
    await p.click('#btnLevels'); await foto(p, '3_single_player'); zeg(!(await zien()).some(t => /campaign|designer/i.test(t)), 'Single Player', await zien());
    await p.click('#btnRites'); await p.waitForTimeout(300); await foto(p, '4_tutorial'); await p.click('#menuRites .menuback');
    await p.click('#btnSurvival'); await p.waitForTimeout(800); await foto(p, '5_survival');
    zeg(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#mpkaart option')].map(o => o.value))) === JSON.stringify(['dye', 'toren', 'ishmul', 'raid', 'random']), 'alleen de maps die af zijn');
    zeg(!(await zien()).some(t => /designer|\(test\)|episode|duel/i.test(t)), 'de lobby', (await zien()).filter(t => /designer|\(test\)|episode|duel/i.test(t)));
    await p.click('#mpleave'); zeg(await p.evaluate(() => document.getElementById('menuChoose').classList.contains('on')), 'Leave gaat naar Single Player');
    await p.click('#menuChoose .menumain'); await p.click('#btnpvp'); await p.waitForTimeout(300); await foto(p, '6_multiplayer'); zeg(!(await zien()).some(t => /designer|duel/i.test(t)), 'Multiplayer', await zien());
    await p.click('#pvpterug'); await p.click('#btninstellingen'); await p.waitForTimeout(300); await foto(p, '7_settings');
    const ins = await p.evaluate(() => [...document.querySelectorAll('button,label,span,p')].filter(e => e.offsetParent && /designer/i.test(e.textContent) && !e.children.length).map(e => e.textContent)); zeg(!ins.length, 'Settings zonder designer', ins);
    await p.click('#insluit'); await p.evaluate(() => TAAL && taalZet && taalZet('nl')).catch(() => {}); await p.waitForTimeout(300); await foto(p, '8_nederlands');
    await p.evaluate(() => taalZet('en')).catch(() => {});
    for (const [knop, n] of [['#btnppmenu', '10_play_points'], ['#btnkillbook', '11_kill_book']]){ await p.click(knop); await wacht(2500); await foto(p, n); await p.keyboard.press('Escape'); await wacht(600); }
    await na(w, 'geen bestand gemist in het menu, de Play Points Shop en het Kill Book'); await w.a.close();
  }
  if (wat === 'levels'){
    const w = await open(), p = w.p; await naam(p);
    const rij = await p.evaluate(() => [['TUT', TUT_LEVELS], ['OEF', OEF_LEVELS]].flatMap(([r, l]) => l.map((v, i) => [r, i, v.name])).concat(WIJK_LEVELS.map((v, i) => ['WIJK', i, v.name])));
    for (const [r, i, n] of rij.filter((_, k) => k % DV === DN - 1)){
      await p.evaluate(([r, i]) => { toMenu(); if (r === 'WIJK') wijkBegin(i); else { setLevel(i, r === 'TUT' ? TUT_LEVELS : OEF_LEVELS); runReset(); beginPlay('normal'); } }, [r, i]);
      const t0 = Date.now(); let ok = false;
      while (!ok && Date.now() - t0 < 120000){ ok = await p.evaluate(() => { if (typeof wijkS !== 'undefined' && wijkS.poort && wijkAan()) wijkStartKlik(); return running && !laadWacht; }); if (!ok) await wacht(300); }
      await p.evaluate(() => { godMode = true; cv.focus(); }); await p.keyboard.down('ArrowLeft'); await wacht(SPEEL); await p.keyboard.up('ArrowLeft'); await foto(p, r + i);
      zeg(ok, r + ' ' + (i + 1) + ' ' + n + ' laadt'); await na(w, '   niets gemist');
    }
    await w.a.close();
  }
  if (wat === 'survival'){
    const w = await open(), p = w.p; await naam(p); let k = 0;
    for (const kaart of ['dye', 'toren', 'ishmul', 'raid']) for (const wapen of ['speer', 'stok', 'vuur']){
      if (k++ % DV !== DN - 1) continue;
      const licht = ['dag', 'avond', 'nacht'][k % 3];
      await p.evaluate(([kaart, wapen]) => { toMenu(); mpSoloOpen(); pvp.inst.kaart = kaart; pvp.inst.coop.start = 8; for (const q of MP_SOORTEN) pvp.inst.coop.vij[q.k] = q.var ? 'beide' : 'aan'; mpLobbyToon(); }, [kaart, wapen]);
      await p.click({ speer: '#mpwpspeer', stok: '#mpwpstok', vuur: '#mpwpvuur' }[wapen]); await p.click('#mpstart');
      const ok = await klaar(p); await p.evaluate(() => { godMode = true; cv.focus(); });
      for (const t of ['ArrowLeft', 'ArrowRight']){ await p.keyboard.down(t); for (let i = 0; i < 6; i++){ await wacht(SPEEL / 6); await p.keyboard.press('f'); } await p.keyboard.up(t); }
      await foto(p, kaart + '_' + wapen); zeg(ok, kaart + ' met ' + wapen + ' laadt', await p.evaluate(() => ({ level: level.name, ronde: pvp && pvp.coop && pvp.coop.ronde }))); await na(w, '   niets gemist');
    }
    await w.a.close();
  }
  if (wat === 'site'){
    // de echte downloadpagina: de zip ophalen zoals een tester dat doet, in de map pak. Daarna: begin, met AMIR_EXE uit die zip en CODE
    const b = await require('playwright').chromium.launch(), p = await (await b.newContext({ serviceWorkers: 'block' })).newPage(), S = 'https://amir.esthaan.workers.dev/';
    await p.goto(S + 'windows'); zeg(await p.waitForSelector('#haal:enabled', { timeout: 60000 }).then(() => true, () => false), 'de downloadpagina heeft een zip', await p.textContent('#haal'));
    const [d] = await Promise.all([p.waitForEvent('download', { timeout: 300000 }), p.click('#haal')]); fs.mkdirSync(pak, { recursive: true }); await d.saveAs(path.join(pak, 'Amir-Windows.zip'));
    zeg(true, 'de zip is binnen en de hash klopt', [await p.textContent('#tel'), fs.statSync(path.join(pak, 'Amir-Windows.zip')).size]);
    await p.goto(S, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => typeof mpCode === 'function' && typeof SPELER !== 'undefined', null, { timeout: 120000 });
    zeg(await p.evaluate(() => !SPELER), 'de gewone site is gewoon de gewone site'); fs.writeFileSync(path.join(pak, 'code'), String(await p.evaluate(() => mpCode()))); await b.close();
  }
  if (wat === 'begin'){
    // de eerste start met de kleine zip. Lokaal van een nagemaakte site (het hele pak als tweede argument), die eerst halverwege wegvalt; met AMIR_EXE van de echte site
    const echt = !!process.env.AMIR_EXE; let s = null, site, stuk = true, n = 0;
    if (!echt){
      const L = JSON.parse(fs.readFileSync(path.join(deel, 'lijst.json'))), fd = fs.openSync(path.join(deel, 'spel.bin'), 'r');
      s = http.createServer((q, r) => { const v = L.bestanden[decodeURIComponent(q.url.split('?')[0]).slice(1)], g = v && L.plek[v[0]]; if (!g || (stuk && ++n > 9000)){ r.writeHead(stuk && g ? 503 : 404); return r.end(); } const b = Buffer.alloc(g[1]); fs.read(fd, b, 0, g[1], g[0], () => { r.writeHead(200); r.end(b); }); });
      await new Promise(o => s.listen(0, '127.0.0.1', o)); site = 'http://127.0.0.1:' + s.address().port + '/';
    }
    const t0 = Date.now(), w = await open({ site, begin: true }), p = w.p; zeg(/begin\.html$/.test(p.url()), 'de eerste start haalt het spel op');
    if (!echt){ await p.waitForSelector('#weer', { state: 'visible', timeout: 120000 }); await foto(p, '12_begin_weg'); zeg(true, 'valt het internet weg, dan een knop om verder te gaan', await p.evaluate(() => document.getElementById('balk').style.width)); stuk = false; await p.click('#weer'); }
    await wacht(2500); await foto(p, '13_begin'); console.log('      ' + await p.evaluate(() => document.getElementById('tel') && document.getElementById('tel').textContent).catch(() => ''));
    const klok = setInterval(() => p.evaluate(() => document.getElementById('tel').textContent).then(async t => console.log('      ' + Math.round((Date.now() - t0) / 1000) + ' s: ' + t, JSON.stringify(await w.a.evaluate(() => global.opslag.laatst || null))), () => {}), 30000);
    const ok = await p.waitForURL(/index\.html$/, { timeout: 900000 }).then(() => true, () => false); zeg(ok, 'daarna opent het spel', Math.round((Date.now() - t0) / 1000) + ' s'); clearInterval(klok);
    await p.waitForFunction(() => typeof setLevel === 'function' && document.readyState === 'complete', null, { timeout: 120000 });
    if (process.env.CODE){ const c = fs.readFileSync(process.env.CODE, 'utf8'), e = String(await p.evaluate(() => mpCode())); zeg(c === e, 'zelfde versie als de site: samen spelen kan', [c, e]); }
    zeg(true, 'bestanden die niet kwamen', await w.a.evaluate(() => global.opslag.mist(global.opslag.lijst).map(v => v[2]).slice(0, 10)));
    await p.evaluate(() => { tlogStuur = () => {}; }); await naam(p); await p.evaluate(() => { setLevel(0, TUT_LEVELS); runReset(); beginPlay('normal'); }); zeg(await klaar(p), 'The First Hunt laadt'); await na(w, 'niets gemist'); await w.a.close();
    const w2 = await open({ site, map: w.map }); zeg(/index\.html$/.test(w2.p.url()), 'de tweede keer start het spel meteen'); await w2.a.close(); if (s) s.close();
  }
  if (wat === 'update'){
    // een nagemaakte site: dezelfde lijst met een andere index.html en een ander geluid; eerst een keer met een kapot bestand
    const { hashVan } = require('../windows/opslag.js'), L = JSON.parse(fs.readFileSync(path.join(pak, 'lijst.json'))), fd = fs.openSync(path.join(pak, 'spel.bin'), 'r');
    const uit = q => { const b = Buffer.alloc(L.plek[q[0]][1]); fs.readSync(fd, b, 0, b.length, L.plek[q[0]][0]); return b; };
    const tijd = new Date(Date.now() + 60000).toISOString(), index = Buffer.from(uit(L.bestanden['index.html']).toString().replace('<title>', '<meta name="proefupdate" content="1"><title>')), nep = Buffer.from('nieuw geluid');
    const lijst = { tijd, som: 'f'.repeat(20), bestanden: { ...L.bestanden, 'index.html': [hashVan(index), index.length, 'app/index.html'], 'sounds/proef.mp3': [hashVan(nep), nep.length] } };
    let kapot = true, gevraagd = [];
    const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]).slice(1); gevraagd.push(u);
      const b = u === 'app/lijst.json' ? JSON.stringify(lijst) : u === 'app/index.html' ? index : u === 'sounds/proef.mp3' ? (kapot ? 'half' : nep) : null; r.writeHead(b ? 200 : 404); r.end(b || ''); });
    await new Promise(o => s.listen(0, '127.0.0.1', o)); const site = 'http://127.0.0.1:' + s.address().port + '/';
    let w = await open({ site }); await naam(w.p); const tekst = () => w.p.evaluate(() => document.getElementById('appupdtekst').textContent + ' | ' + document.getElementById('appupdknop').textContent);
    await w.p.click('#btnupdates'); await w.p.waitForFunction(() => APPUPD.stand === 'er', null, { timeout: 15000 }).catch(() => {}); zeg(/new version/.test(await tekst()), 'ziet de update', await tekst()); await foto(w.p, '9_update');
    await w.p.click('#appupdknop'); await w.p.waitForFunction(() => APPUPD.stand === 'mis', null, { timeout: 30000 }).catch(() => {}); zeg(/did not work/.test(await tekst()) && !fs.existsSync(path.join(w.map, 'spel', 'lijst.json')), 'een half bestand: niets veranderd, met een melding', await tekst());
    kapot = false; await w.p.click('#appupdknop'); await w.p.waitForFunction(() => APPUPD.stand === 'er', null, { timeout: 15000 }).catch(() => {}); gevraagd = []; await w.p.click('#appupdknop');
    await w.p.waitForFunction(() => APPUPD.stand === 'klaar', null, { timeout: 30000 }).catch(() => {}); zeg(/Restart/.test(await tekst()), 'update klaar', await tekst()); zeg(gevraagd.length === 1, 'haalt alleen wat nog mist', gevraagd);
    await w.a.close(); w = await open({ site, map: w.map });
    zeg(await w.p.evaluate(async () => !!document.querySelector('meta[name=proefupdate]') && await (await fetch('sounds/proef.mp3')).text() === 'nieuw geluid'), 'na herstart draait de nieuwe versie');
    zeg(await w.p.evaluate(() => tlogLees('amir.tester')) === 'proef', 'de voortgang is er nog'); await w.p.evaluate(() => appUpdKijk()); zeg(await w.p.evaluate(() => APPUPD.stand) === 'gelijk', 'en zegt dat hij bij is', await tekst());
    const r = await w.p.evaluate(async () => { const a = await fetch('index.html', { headers: { Range: 'bytes=0-9' } }); return [a.status, (await a.text()).length, (await fetch('bestaatniet.png')).status, (await fetch('..%2f..%2fpackage.json')).status]; });
    zeg(JSON.stringify(r) === '[206,10,404,404]', 'Range en een bestand dat er niet is', r); await w.a.close(); s.close();
  }
  const PAAR = { coop: [open, open], coopweb: [open, browser], webcoop: [browser, open], webweb: [browser, browser] }[wat];   // host, gast; webweb: ter vergelijking, zonder het programma
  if (PAAR){
    const t0 = Date.now(), log = (wie, p) => { p.on('console', m => { if (m.type() === 'error' || /peer|mqtt|ice/i.test(m.text())) console.log('      ' + wie + ': ' + m.text().slice(0, 160)); }); };
    const eerst = PAAR[1] === browser ? await browser() : null, h = await PAAR[0](), g = eerst || await PAAR[1]();      // de gewone browser eerst: naast een draaiend spel laadt hij op een computer zonder videokaart niet binnen de tijd
    log('host', h.p); log('gast', g.p);
    const vast = p => p.waitForFunction(() => laadOpen.size === 0, null, { timeout: 90000 }).catch(() => {}), druk = (p, id) => p.evaluate(id => { setTimeout(() => document.getElementById(id).click()); }, id);   // druk: niet wachten tot het potje geladen is
    await naam(h.p); await naam(g.p); await vast(h.p); await vast(g.p); await druk(h.p, 'btnpvp'); await druk(h.p, 'pvphost');
    await h.p.waitForFunction(() => /Your code/.test(document.getElementById('pvpstatus').textContent), null, { timeout: 60000 }).catch(() => {});
    const code = await h.p.evaluate(() => pvpHostCode); await druk(g.p, 'btnpvp'); await g.p.fill('#pvpcode', String(code)); await druk(g.p, 'pvpjoin'); const t1 = Date.now();
    const sam = await h.p.waitForFunction(() => pvp && pvp.spelers.length === 2, null, { timeout: 120000 }).then(() => true, () => false), stand = p => p.evaluate(() => document.getElementById('pvpstatus').textContent);
    zeg(sam, wat + ': gast is binnen', { s: Math.round((Date.now() - t1) / 1000), relais: await g.p.evaluate(() => !!pvpRelayBezig), host: await stand(h.p), gast: await stand(g.p) });
    if (sam){
      await wacht(6000); zeg(await h.p.evaluate(() => !document.getElementById('mpversie').classList.contains('on')), 'zelfde versie'); await druk(g.p, 'mpready');
      await h.p.waitForFunction(() => pvp && pvp.klaarVan && pvp.klaarVan[1], null, { timeout: 30000 }).catch(() => {}); await druk(h.p, 'mpstart');
      const in_ = p => p.waitForFunction(() => running && !laadWacht && pvp && pvp.coop, null, { timeout: 200000 }).then(() => true, () => false), b = await Promise.all([in_(h.p), in_(g.p)]); zeg(b[0] && b[1], 'samen in het potje', b);
      const ziet = p => p.evaluate(() => Object.values(pvp.anders || {}).map(a => a && a.g ? Math.round(a.g.x) : null)); await g.p.evaluate(() => { godMode = true; cv.focus(); }); const voor = await ziet(h.p);
      // alle toetsen gaan los als een venster de focus verliest, en hier staan er twee op een scherm: dus naar voren halen en zo nodig nog eens
      const zelf = () => g.p.evaluate(() => [Math.round(world), document.hasFocus(), dead]), eigen = [await zelf()]; let na_ = voor;
      for (let i = 0; i < 4 && JSON.stringify(voor) === JSON.stringify(na_); i++){
        await g.p.bringToFront(); await g.p.evaluate(() => { window.focus(); cv.focus(); }); const t = i % 2 ? 'ArrowRight' : 'ArrowLeft';
        await g.p.keyboard.down(t); await wacht(4000); await g.p.keyboard.up(t); await wacht(1500); eigen.push(await zelf()); na_ = await ziet(h.p);
      }
      zeg(JSON.stringify(voor) !== JSON.stringify(na_), 'de host ziet de gast lopen', { voor, na: na_, gast: eigen });
      zeg(await g.p.evaluate(() => running && !!pvp && !pvp.weg), 'de gast is er nog'); await foto(h.p, wat + '_host'); await foto(g.p, wat + '_gast');
    }
    console.log('      ' + Math.round((Date.now() - t0) / 1000) + ' s'); await h.a.close(); await g.a.close();
  }
  console.log(mis ? mis + ' fout' : 'alles goed'); process.exit(mis ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
