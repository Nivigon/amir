// De stadswacht van Ishmul (WACHT, de Dornische wacht): in de sandbox (frames geladen, de ademlus loopt, een variatie,
// omdraaien naar rechts en weer terug, de speerslag met twee keer de plof) en in de Co-op op Ishmul bij de Water Court
// (de wacht op de grens en die bij de dichte stadspoort, op schermgrootte). Maakt schermafdrukken en meldt OK of FOUT.
// node tools/stadswacht_test.js [uitmap]      (standaard /tmp/stadswacht, met een eigen server)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/stadswacht';
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp',
               '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  p.on('response', r => { if (r.status() === 404 && /stadswacht|bijl_grond/.test(r.url())) { fouten++; console.log('404:', r.url()); } });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' });
  const wacht = ms => p.waitForTimeout(ms);
  const tot = (f, ms) => p.waitForFunction(f, null, { timeout: ms || 20000 }).then(() => true, () => false);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof startSandbox === 'function', null, { timeout: 120000 }); await wacht(1500);
  await p.evaluate(() => startSandbox());
  await p.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 }); await wacht(1200);
  await p.evaluate(() => { const h = document.getElementById('hint'); if (h) h.style.display = 'none'; });
  const paneel = aan => p.evaluate(aan => { const e = document.getElementById('sandbox'); if (e) e.style.visibility = aan ? '' : 'hidden'; }, aan);
  await p.evaluate(() => { document.querySelector('[data-wacht="wacht"]').click(); window._plof = 0; const o = banStemSpeel; banStemSpeel = (k, v) => { if (k === wachtPlof) window._plof++; return o(k, v); }; });
  meld(await tot(() => Object.keys(WACHT.sets).every(k => wachtImgsNu()[k] && wachtImgsNu()[k].every(imgReady)), 60000), 'alle frames geladen');
  await p.evaluate(() => { const q = level.stadswachten[0]; window._houd = setInterval(() => { world = q.x + 300; ph = terrainH(world); }, 20); });
  const st = () => p.evaluate(() => { const w = wachtLijst[0]; return w.anim + ':' + w.fr + (w.rechts ? ' R' : ''); });
  const a0 = await st(); await wacht(1200); const a1 = await st();
  meld(a0 !== a1 && a1.startsWith('adem'), 'de ademlus loopt (' + a0 + ' -> ' + a1 + ')');
  await paneel(false); await foto('1_ademen'); await paneel(true);
  await p.evaluate(() => document.getElementById('sbwachtpraat').click());
  meld(await tot(() => WACHT.variaties.includes(wachtLijst[0].anim), 8000), 'een variatie begint (' + await st() + ')');
  await wacht(2600); await paneel(false); await foto('2_variatie'); await paneel(true);
  meld(await tot(() => wachtLijst[0].anim === 'adem', 12000), 'na de variatie weer ademen');
  await p.evaluate(() => document.getElementById('sbwachtom').click());
  meld(await tot(() => wachtLijst[0].anim === 'draai', 4000), 'hij draait');
  await wacht(1300); await paneel(false); await foto('3_draai'); await paneel(true);
  meld(await tot(() => wachtLijst[0].anim === 'adem_r' && wachtLijst[0].rechts, 6000), 'en staat naar rechts (' + await st() + ')');
  await wacht(500); await paneel(false); await foto('4_rechts'); await paneel(true);
  await p.evaluate(() => document.getElementById('sbwachtslag').click());
  meld(await tot(() => wachtLijst[0].anim === 'draai' && wachtLijst[0].terug, 4000), 'voor de speerslag draait hij eerst terug');
  meld(await tot(() => wachtLijst[0].anim === 'slag', 6000), 'de speerslag begint');
  await wacht(2200); await paneel(false); await foto('5_slag'); await paneel(true);
  meld(await tot(() => wachtLijst[0].anim === 'adem', 8000), 'na de speerslag weer ademen');
  meld((await p.evaluate(() => window._plof)) === 2, 'twee keer de plof (' + await p.evaluate(() => window._plof) + ')');
  await p.evaluate(() => clearInterval(window._houd));
  // de Co-op op Ishmul: de Water Court open, de wacht op de grens en die bij de stadspoort
  await p.evaluate(() => { mpSoloOpen(); pvp.inst.modus = 'coop'; pvp.inst.kaart = 'ishmul'; mpStart(); });
  await p.waitForFunction(() => running && !laadWacht && level && level.stadswachten && level.stadswachten.length >= 2, null, { timeout: 180000 }).catch(() => {});
  await wacht(3000);
  await p.evaluate(() => { wcOpen(false); level.spawns = []; });
  meld(await tot(() => Object.keys(WACHT.sets).every(k => wachtImgsNu()[k] && wachtImgsNu()[k].every(imgReady)), 60000), 'Co-op: frames geladen');
  for (const [rol, dx, n] of [['wc', -420, '6_coop_grens'], ['poort', -480, '7_coop_poort']]){
    await p.evaluate(({ rol, dx }) => { const q = level.stadswachten[wachtRol(rol)]; window._houd = setInterval(() => { world = q.x + dx; ph = terrainH(world); }, 20); }, { rol, dx });
    await wacht(1500); await foto(n);
    await p.evaluate(() => clearInterval(window._houd));
  }
  // de Water Court in: hij draait zich naar je om; iedereen Ready: de speerslag
  await p.evaluate(() => { window._houd = setInterval(() => { world = WC.grens + 120; ph = terrainH(world); }, 20); });
  meld(await tot(() => wachtLijst[wachtRol('wc')].rechts, 8000), 'Co-op: wie de Water Court in loopt, ziet hem omdraaien');
  await wacht(600); await foto('8_coop_welkom');
  await p.evaluate(() => { const C = pvp.coop; C.wc.fase = 'terug'; wachtDoe('wc', 'slag'); });
  meld(await tot(() => wachtLijst[wachtRol('wc')].anim === 'slag', 8000), 'Co-op: terug naar Ishmul, de speerslag');
  await wacht(2200); await foto('9_coop_slag');
  await p.evaluate(() => clearInterval(window._houd));
  // het licht op hem (PLICHT) en zijn schaduw (ZON_ELLIPS) in de andere versies: Clear night en de diepe nacht met fakkels
  for (const v of ['maan', 'donker']){
    await p.evaluate(v => { mpcVersieZet(v); const q = level.stadswachten[wachtRol('poort')]; window._houd = setInterval(() => { world = q.x - 480; ph = terrainH(world); }, 20); }, v);
    await wacht(1800); await foto('10_coop_' + v);
    await p.evaluate(() => clearInterval(window._houd));
  }
  // de wacht op de galerij (WACHT.galerij): overdag beide deuren dicht en hij kijkt om; bij nacht slaapt hij, rechtop langs
  // hem hoort hij je, gebukt erlangs mag je de achterste deur in (en daar staat de kist met 35 goud)
  const gal = (dx, gebukt) => p.evaluate(({ dx, gebukt }) => {
    clearInterval(window._houd);
    const q = level.stadswachten[wachtRol('galerij')], v = stadDeurVloer(WACHT.galerij.deur, nowScale()), A = CHAR_H * nowScale();
    snakes.length = 0; dead = false; lives = 9;          // de ronde loopt door: de vijanden weg, en hij blijft leven
    window._houd = setInterval(() => { world = q.x + dx * A; ph = v; vy = 0; onGround = true; jump = false; invuln = 1; dead = false; snakes.length = 0; keys['ArrowDown'] = gebukt; duckT = gebukt ? 1 : 0; }, 10);
  }, { dx, gebukt });
  const deurE = g => p.evaluate(g => { const a = binnenEBij(); return a ? (a.soort + ':' + a.gevel + ':' + (wachtDeurDicht(a.gevel, a.v) ? 'dicht' : 'open')) : 'geen'; }, g);
  const deurX = g => p.evaluate(g => (stadDeurMaat({ gevel: g, verdieping: 1 }, nowScale()).cx - level.stadswachten[wachtRol('galerij')].x) / (CHAR_H * nowScale()), g);
  await p.evaluate(() => { wcOpen(false); mpcVersieZet('dag'); }); await wacht(400);
  const d5 = await deurX(5), d4 = await deurX(4);   // de linkerdeur (altijd dicht) en de rechterdeur (de deur waar je in moet)
  await gal(-1.2, false); await wacht(1500);
  meld(await tot(() => wachtLijst[wachtRol('galerij')].rechts, 6000), 'galerij: wakker draait hij zich naar wie van links aankomt');
  await foto('11_galerij_dag');
  meld(await p.evaluate(() => wachtDeurDicht(4, 1)), 'galerij overdag: de rechterdeur is dicht');
  await gal(d5, false); await wacht(300);
  meld(/dicht/.test(await deurE(5)), 'galerij overdag: de linkerdeur is dicht (' + await deurE(5) + ')');
  // de winkeldeur van Duka beneden (ook gevel 5) is altijd open, overdag en bij nacht: de wacht gaat alleen over de deuren boven
  const duka = () => p.evaluate(() => {
    clearInterval(window._houd);
    const dm = stadDeurMaat({ gevel: 5, verdieping: 0 }, nowScale());
    window._houd = setInterval(() => { world = dm.cx; ph = terrainH(dm.cx); vy = 0; onGround = true; jump = false; invuln = 1; dead = false; snakes.length = 0; keys['ArrowDown'] = false; duckT = 0; }, 10);
  });
  await duka(); await wacht(300);
  meld(/in:5:open/.test(await deurE(5)), 'overdag: de winkeldeur van Duka beneden is open (' + await deurE(5) + ')');
  // een nacht waarin hij wakker blijft (de knikkerzak, WACHT.galerij.slaapZak): de rechterdeur blijft dicht
  await p.evaluate(() => { mpcVersieZet('maan'); mpcWachtWakker = true; });
  await gal(-2, false); await wacht(800);
  meld(await p.evaluate(() => wachtLijst[wachtRol('galerij')].anim !== 'slaap' && wachtDeurDicht(4, 1)), 'galerij bij een wakkere nacht: hij slaapt niet en de deur is dicht');
  await p.evaluate(() => { mpcWachtWakker = false; });   // vanaf hier een nacht waarin hij slaapt
  await duka(); await wacht(800);
  meld(/in:5:open/.test(await deurE(5)), 'bij nacht: de winkeldeur van Duka beneden is open (' + await deurE(5) + ')');
  await gal(-2, false); await wacht(800);
  meld(await p.evaluate(() => wachtLijst[wachtRol('galerij')].anim === 'slaap'), 'galerij bij nacht: hij slaapt');
  await foto('12_galerij_nacht');
  await gal(-2, false); await wacht(200); await gal(0, false); await wacht(200); await gal(d4, false); await wacht(300);
  meld(/dicht/.test(await deurE(4)) && await p.evaluate(() => wachtGal.gezien), 'galerij bij nacht: rechtop erlangs hoort hij je');
  await gal(-4, true); await tot(() => wachtLijst[wachtRol('galerij')].anim === 'slaap' && !wachtLijst[wachtRol('galerij')].betrap, 12000);   // de slag eerst uit
  await gal(-4, true); await wacht(200); await p.evaluate(() => { wachtGal.gezien = false; }); await gal(-9, true); await wacht(200);
  await gal(-2, true); await wacht(200); await gal(0, true); await wacht(200); await gal(d4, true); await wacht(300);
  meld(/open/.test(await deurE(4)), 'galerij bij nacht: gebukt erlangs gaat de rechterdeur open (' + await deurE(4) + ')');
  meld(/dicht/.test(await (async () => { await gal(d5, true); await wacht(300); return deurE(5); })()), 'galerij bij nacht: de linkerdeur blijft dicht');
  meld(await p.evaluate(() => level.kisten.some(k => k.goud === 35)), 'de kist met 35 goud staat in de kamer');
  // betrapt (wachtBetrap): rechtop bij de slapende wacht sta je vast, hij slaat (1 schade) en slaapt daarna weer
  const vrij = () => p.evaluate(() => { clearInterval(window._houd); keys['ArrowDown'] = false; });
  await gal(-3, false); await tot(() => wachtLijst[wachtRol('galerij')].anim === 'slaap' && !wachtLijst[wachtRol('galerij')].betrap, 12000); await vrij();
  await p.evaluate(() => { const q = level.stadswachten[wachtRol('galerij')], A = CHAR_H * nowScale(); wachtGal.gezien = false; invuln = 0; godMode = false; lives = 9; duckT = 0; world = q.x - 0.3 * A; window._lev = lives; });
  meld(await tot(() => wachtGal.vast, 3000), 'betrapt: rechtop bij hem sta je vast');
  meld(await tot(() => wachtLijst[wachtRol('galerij')].anim === 'slag', 4000), 'betrapt: hij slaat met de speer');
  await wacht(250); await foto('13_galerij_betrapt');
  meld(await tot(() => !wachtGal.vast && lives < window._lev, 20000), 'betrapt: de slag kost een leven en je bent weer los (' + await p.evaluate(() => window._lev + ' -> ' + lives) + ')');
  meld(await tot(() => wachtLijst[wachtRol('galerij')].anim === 'slaap', 6000), 'betrapt: daarna slaapt hij weer');
  // samen sluipen: gebukt, maar een teamgenoot staat ook bij hem: betrapt
  await gal(-3, true); await tot(() => wachtLijst[wachtRol('galerij')].anim === 'slaap' && !wachtLijst[wachtRol('galerij')].betrap, 12000);
  await p.evaluate(() => {
    const q = level.stadswachten[wachtRol('galerij')], A = CHAR_H * nowScale(), v = stadDeurVloer(WACHT.galerij.deur, nowScale());
    wachtGal.gezien = false; pvp.spelers.push(7); pvp.anders[7] = { g: { x: q.x - 0.8 * A, h: v, d: 0 }, nu: null };
  });
  await gal(-0.3, true); await wacht(400);
  meld(await p.evaluate(() => wachtGal.gezien && !!wachtLijst[wachtRol('galerij')].betrap), 'samen sluipen: met een teamgenoot erbij betrapt hij je meteen');
  await p.evaluate(() => { pvp.spelers = pvp.spelers.filter(x => x !== 7); delete pvp.anders[7]; });
  await gal(-3, false); await tot(() => wachtLijst[wachtRol('galerij')].anim === 'slaap' && !wachtLijst[wachtRol('galerij')].betrap, 12000);
  // overdag houdt hij je tegen: van de trapkant kom je niet langs hem
  await p.evaluate(() => mpcVersieZet('dag')); await gal(-1.5, false); await wacht(500); await vrij();
  await p.evaluate(D4 => { const q = level.stadswachten[wachtRol('galerij')], A = CHAR_H * nowScale(); world = q.x + 0.2 * A * Math.sign(D4); }, d4);
  await wacht(200);
  const rest = await p.evaluate(() => { const q = level.stadswachten[wachtRol('galerij')]; return (world - q.x) / (CHAR_H * nowScale()); });
  meld(rest * Math.sign(d4) < -0.3, 'overdag: hij houdt je tegen, je komt niet langs hem (' + rest.toFixed(2) + ' Amir)');
  await p.evaluate(() => clearInterval(window._houd));
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
