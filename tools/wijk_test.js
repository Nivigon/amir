// The Back Streets (WIJK): het menu, het paneel met de drie modi, de kaart van de nieuwe bandiet op het laadscherm, de modus in
// het level, het laatste stuk na een val, het trucje met het zand, de speerpunten, de beloning, Mchanga's keuze, elke straat van begin tot eind (--straat=3: alleen die, dus naast elkaar te draaien; --straten: Jeradi, de winkel en de titels), Jeradi, de winkel, de titels en
// de Play Points Shop in het hoofdmenu. Maakt schermafdrukken en meldt OK of FOUT.
//   node tools/wijk_test.js [uitmap] [--straat=1..8 | --straten]   (standaard /tmp/wijk)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), ARG = process.argv.slice(2), NR = +((ARG.find(a => a.startsWith('--straat=')) || '').slice(9)), STRATEN = ARG.includes('--straten'), UIT = ARG.find(a => !a.startsWith('--')) || '/tmp/wijk';
fs.mkdirSync(UIT, { recursive: true });
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.webp': 'image/webp',
               '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css' };
let fouten = 0;
const meld = (ok, t) => { if (!ok) fouten++; console.log((ok ? 'OK   ' : 'FOUT ') + t); };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.addInitScript(() => { window.__auto = true; let n = 0; setInterval(() => { const b = document.getElementById('laadstart'); n = b && b.classList.contains('klaar') && !b.disabled ? n + 1 : 0; if (n >= 4 && window.__auto){ n = 0; b.click(); } }, 250); });   // Start op het laadscherm van een straat: vanzelf
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  p.on('response', r => { if (r.status() === 404) { fouten++; console.log('404:', r.url()); } });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' });
  const wacht = ms => p.waitForTimeout(ms);
  const tot = (f, ms) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
  const speelt = () => tot(() => !laadWacht && running && !dead && !paused && pvp && pvp.coop && pvp.coop.fase === 'ep', 120000);
  const paneel = s => tot('document.getElementById("wijkui").classList.contains("on") && wijkS.soort === "' + s + '"', 30000);
  // elke straat van begin tot eind, op de drie modi om de beurt: het verslaan gaat vanzelf (alles wat leeft valt), het lopen in sprongen
  const straat = async i => {
    for (const _ of [0]){
      const m = ['easy', 'normal', 'nightmare'][i % 3];
      await p.evaluate(([i, m]) => { if (pvp) mpNaarLobby(); wijkModusOpen = () => true; wijkModusZet(m); wijkSpeel(i); }, [i, m]); await wacht(300);
      await p.evaluate(() => document.getElementById('wijkga').click()); await wacht(2500); await foto('straat' + (i + 1) + '_0_kaart');
      if (!await speelt()){ meld(false, 'straat ' + (i + 1) + ' begint'); continue; }
      await p.evaluate(() => { clearInterval(window._val); window._val = setInterval(() => { invuln = 1; }, 40); window._soort = new Set(); });
      await wacht(1500); await foto('straat' + (i + 1) + '_1_begin');
      const plek = await p.evaluate(() => ({ eind: levelEndX(), hl: (level.hinderlagen || []).map(h => h.x), sp: level.spawns.length }));
      let x = 0, n = 2, laatst = 0, klaar = false;
      const t0 = Date.now();
      while (Date.now() - t0 < 200000 && !klaar){
        const st = await p.evaluate(() => {
          for (const q of MPC_LIJSTEN) if (!q.los) for (const o of q.l()) if (mpcLeeft(o)){ window._soort.add(o.mpSoort || q.k); }
          return { regie: !!hinderVast(), vecht: !!hinderVecht(), leeft: MPC_LIJSTEN.filter(q => !q.los).flatMap(q => q.l()).filter(o => mpcLeeft(o) && Math.abs(o.x - world) < 1500).length, klaar: wijkS.soort === 'klaar', x: world };
        });
        if (st.klaar){ klaar = true; break; }
        if (st.leeft && !st.regie){
          await wacht(700); if (n < 9) await foto('straat' + (i + 1) + '_' + (n++) + '_' + Math.round(-st.x));
          await p.evaluate(() => { for (const q of MPC_LIJSTEN) if (!q.los){ const l = q.l(); for (const o of l.slice()) if (mpcLeeft(o)){ mpcKill(o); l.splice(l.indexOf(o), 1); } } if (typeof fosforSlangen !== 'undefined') fosforSlangen.length = 0; });
        }
        // straat 7 (DEAL): na de spionnen de ton stuk, de kalebas pakken en de kaart wegklikken
        const kaart = await p.evaluate(() => { if (!level.deal || !dealS) return false; const t = tonnen.find(t => t.src === level.tonnen[level.deal.les]); if (dealS.fase === 'ton' && t && !t.weg) tonBreek(t, 0, false); return !!dealKaart; });
        if (kaart){ await wacht(900); await foto('straat' + (i + 1) + '_kaart'); await p.keyboard.press('Enter'); meld(await tot(() => !dealKaart && !paused && dealS.fase === 'markt', 3000), 'straat 7: de kaart, en Enter gaat naar de markt'); }
        if (!st.regie) await p.evaluate(() => { ph = 0; world -= 260; });
        await wacht(180);
      }
      meld(klaar, 'straat ' + (i + 1) + ' (' + m + '): van begin tot eind' + (klaar ? '' : ', bleef op ' + await p.evaluate(() => Math.round(world) + ' ' + pvp.coop.fase + ' ' + JSON.stringify(hinder && hinder.stand))));
      const wie = await p.evaluate(() => [...window._soort].join(' ')); const open = await p.evaluate(() => level.spawns.filter(q => !q.used && q.kv == null).map(q => q.kind + q.x).join());
      meld(!open, 'straat ' + (i + 1) + ': iedereen kwam (' + wie + ')' + (open ? ', niet: ' + open : ''));
      await wacht(2600); await foto('straat' + (i + 1) + '_9_klaar');
    }
  };
  const winkels = async () => {
    await p.evaluate(() => { const o = wijkLees(); for (let i = 0; i < WIJK_LEVELS.length; i++) o.uit[i] = ['easy']; wijkBewaar(o); });
    await p.evaluate(() => { mpNaarLobby(); wijkModusZet('easy'); wijkSpeel(4); document.getElementById('wijkga').click(); }); await speelt(); await wacht(600);
    meld(await p.evaluate(() => jer.plek === 'wijk' && pvp.coop.goud === 25 && pvp.coop.koop.pathfinder === 1 && pvp.coop.koop.slot === true), 'straat 5: Jeradi is er, 25 goud, en de cadeaus van de vorige straten');
    await p.evaluate(() => { window._w = setInterval(() => { if (!winkelUIAan) world = jer.x + 120; invuln = 1; for (const q of MPC_LIJSTEN) if (!q.los) q.l().length = 0; }, 50); }); await wacht(2500);
    await p.evaluate(() => jerE()); meld(await tot(() => winkelUIAan && gifCarry === 1, 8000), 'E bij Jeradi: zijn kistje open, en het eerste flesje is een cadeau'); await wacht(700); await foto('jeradi');
    await p.evaluate(() => { clearInterval(window._w); winkelUIDicht(); mpNaarLobby(); wijkSpeel(2); document.getElementById('wijkga').click(); }); await speelt(); await wacht(500);
    meld(await p.evaluate(() => { const v = MPC_WINKEL.filter(mpcWinkelVoorMij).map(q => q.k).join(); return v === 'kalebas,speer'; }), 'straat 3: de winkel verkoopt alleen een kalebas en een speer');
    await p.evaluate(() => { world = -20300; }); await wacht(1500); await foto('winkel');
    // een straat opnieuw: alleen wat je in de straten daarvoor verdiende, ook als alles al gehaald is (Tom, 31-12-2026)
    const kados = await p.evaluate(() => { const bak = localStorage.getItem(WIJK.key), o = wijkLees(); for (let i = 0; i < WIJK_LEVELS.length; i++) o.uit[i] = ['nightmare']; wijkBewaar(o);
      const uit = WIJK_LEVELS.map((_, i) => { const K = {}; wijkKado(K, i); return Object.keys(K).sort().join(); });
      if (bak == null) localStorage.removeItem(WIJK.key); else localStorage.setItem(WIJK.key, bak); return uit; });
    const reach = kados.map(k => k.split(',').includes('ardhireach')), eerste = reach.indexOf(true);
    meld(kados[0] === '' && kados[1] === 'leven,rond' && eerste === 6 && reach.slice(eerste).every(Boolean) && kados[7].includes('pfzweep') && !kados[6].includes('pfzweep'), 'een straat opnieuw: alleen de cadeaus van de straten daarvoor ' + JSON.stringify(kados));
    // de titels: alles uit, en alles op Nightmare
    meld(await p.evaluate(() => wijkTitels().join() === 'Street Hunter' && ppTitels().includes('Street Hunter')), 'alle straten uit: de titel Street Hunter');
    meld(await p.evaluate(() => { const o = wijkLees(); for (let i = 0; i < WIJK_LEVELS.length; i++) o.uit[i] = ['nightmare']; wijkBewaar(o); return wijkTitels().length === 2; }), 'alles op Nightmare: ook Nightmare of Ishmul');
    // wie The Back Streets al uit had toen er een straat 7 tussen kwam (29-12-2026): niets kwijt, en geen tweede keer Play Points
    const oud = await p.evaluate(() => { const zeven = v => Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(i => [i, v]));
      localStorage.setItem(WIJK.key, JSON.stringify({ modus: 'normal', punten: { 6: ['uit', 'heel'] }, uit: zeven(['normal']) }));
      const een = [wijkTitels().join(), wijkPunten(6).length, wijkPunten(7).length, !!wijkLees().uit[6], (wijkLees().uit[7] || []).join(), kbGids('jasusi')];
      wijkModusZet('normal'); const twee = [wijkTitels().join(), wijkPunten(7).length, JSON.parse(localStorage.getItem(WIJK.key)).v, !!wijkLees().uit[6]];
      wijkS = wijkNieuw(6); const g = wijkGehaald();
      localStorage.setItem(WIJK.key, JSON.stringify({ modus: 'normal', punten: {}, uit: { 0: ['easy'] } })); const nieuw = [wijkTitels().length, kbGids('jasusi'), !!wijkLees().oud];
      return { een, twee, gehaald: [g.kado, g.punten, g.titels.length], nieuw }; });
    meld(JSON.stringify(oud) === JSON.stringify({ een: ['Street Hunter', 0, 2, false, 'normal', true], twee: ['Street Hunter', 2, 2, false], gehaald: [true, false, 0], nieuw: [0, false, false] }), 'oude voortgang: straat 7 werd straat 8, titel en guide blijven, geen dubbele punten ' + JSON.stringify(oud));
  };
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof wijkSpeel === 'function' && typeof mpSoloOpen === 'function', null, { timeout: 120000 }); await wacht(1500);
  if (NR || STRATEN){
    if (NR) await straat(NR - 1); else await winkels();
    console.log(fouten ? fouten + ' fouten' : 'alles goed'); await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
  }
  // de Play Points Shop vanuit het hoofdmenu
  await p.evaluate(() => { localStorage.removeItem(WIJK.key); showMenu('menuMain'); });
  await foto('00_hoofdmenu');
  await p.evaluate(() => document.getElementById('btnppmenu').click()); await wacht(1500);
  meld(await p.evaluate(() => pp.open && startEl.inert), 'hoofdmenu: de Play Points Shop gaat open, de lobby eronder doet niet mee');
  await foto('01_shop');
  await p.evaluate(() => document.querySelector('#ppwin .ppdicht').click()); await wacht(400);
  meld(await p.evaluate(() => !pvp && !pp.open && document.getElementById('menuMain').classList.contains('on')), 'sluiten: terug in het hoofdmenu');
  // het menu en het paneel
  await p.evaluate(() => { tutGehaald(TUT_LEVELS.indexOf(TUT_3)); showMenu('menuRites'); document.getElementById('btnWijk').click(); }); await wacht(600);
  meld(await p.evaluate(() => document.getElementById('menuWijk').classList.contains('on')), 'Tutorial: The Back Streets heeft een eigen menu');
  await foto('02_menu');
  await p.evaluate(() => document.getElementById('btnplayWijk').click()); await wacht(300);
  meld(await p.evaluate(() => wijkS.soort === 'start' && document.querySelectorAll('#wijkui .wmodi button').length === 3), 'Play: het paneel met drie modi');
  await foto('03_modus');
  await p.keyboard.press('ArrowLeft');
  meld(await p.evaluate(() => wijkLees().modus === 'easy'), 'pijl links: Easy');
  await p.keyboard.press('Enter');
  await p.evaluate(() => { window.__auto = false; });
  meld(await tot(() => document.querySelector('#laadraid .wijktekst') && document.querySelectorAll('#laadraid li').length === 3 && document.getElementById('laadraid').classList.contains('on'), 20000), 'laadscherm: de nieuwe bandiet met drie tips');
  await p.keyboard.press('Enter'); meld(await p.evaluate(() => laadWacht && wijkS.poort && document.getElementById('laadstart').disabled), 'laadscherm: tijdens het laden doet Enter niets');
  meld(await tot(() => document.getElementById('laadstart').classList.contains('klaar'), 120000), 'laadscherm: klaar met laden, dan Start');
  await wacht(2500); await foto('04_kaart'); meld(await p.evaluate(() => laadWacht && !document.getElementById('laadstart').disabled), 'laadscherm: het level begint niet vanzelf');
  await p.keyboard.press('Enter'); await p.evaluate(() => { window.__auto = true; });
  meld(await speelt(), 'de straat begint'); await wacht(1500); await foto('05_begin');
  meld(await p.evaluate(() => !pvp.coop.koop.rond), 'nog geen Full Circle rondom');
  const tel = () => p.evaluate(() => ['spawns', 'hppotions', 'tips'].map(v => (level[v] || []).length).join());
  const ez = await tel();
  // de luifel: erop, en met de hoge sprong bij de kalebas
  const x = await p.evaluate(() => level.stad.luifels.filter(q => q.ritme).length);
  meld(!!x, 'er hangen luifels die veren (' + x + ')');
  await p.evaluate(() => { window._taai = setInterval(() => { invuln = 1; }, 50); world = -1330; }); await wacht(900); await foto('06_luifel');
  await p.evaluate(() => { world = -1700; }); await wacht(1200); await foto('07_bandiet');
  // vallen voorbij het eerste stuk
  await p.evaluate(() => { world = -3000; }); 
  meld(await tot(() => wijkS.cp === -2800, 4000), 'voorbij -2800: Checkpoint');
  await p.evaluate(() => { clearInterval(window._taai); invuln = 0; lives = 0; amirSterf(); });
  meld(await paneel('dood'), 'gevallen: het eigen paneel'); await wacht(300); await foto('08_dood');
  await p.keyboard.press('Enter');
  meld(await speelt(), 'Try again'); await wacht(500);
  meld(await p.evaluate(() => Math.abs(world + 2800) < 150 && lives > 0), 'hij staat bij het laatste stuk, met levens (' + await p.evaluate(() => Math.round(world)) + ')');
  // opnieuw kiezen onderweg: Nightmare, van voren af aan
  await p.evaluate(() => mpCoopOpnieuw()); await wacht(200);
  meld(await p.evaluate(() => wijkS.soort === 'start' && paused), 'Shift+O: eerst de modus'); 
  await p.keyboard.press('Escape'); await wacht(200);
  meld(await p.evaluate(() => !paused && pvp.coop.fase === 'ep'), 'Esc: gewoon verder spelen');
  await p.evaluate(() => mpCoopOpnieuw()); await p.keyboard.press('ArrowRight');
  meld(await p.evaluate(() => wijkModus() === 'easy' && document.querySelectorAll('#wijkui .wmodi .opslot').length === 2), 'nieuwe speler: Normal en Nightmare op slot, het pijltje blijft op Easy');
  meld(await p.evaluate(() => { const o = n => WIJK.standen.filter(m => wijkModusOpen(m, { uit: n })).join(); return [o({}), o({ 1: ['easy'] }), o({ 2: ['easy'] }), o({ 2: ['normal'] }), o({ 0: ['normal'] })].join(' '); }) === 'easy easy easy,normal easy,normal,nightmare easy,normal', 'Normal open na straat 3 op Easy, Nightmare na straat 3 op Normal');
  await p.keyboard.press('Escape'); await p.evaluate(() => { wijkModusOpen = () => true; mpCoopOpnieuw(); }); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter');
  meld(await speelt(), 'Nightmare begint'); await wacht(500);
  const nm = await tel();
  meld(+nm.split(',')[0] > +ez.split(',')[0] && +nm.split(',')[1] < +ez.split(',')[1] && nm.split(',')[2] === '0', 'Nightmare: meer vijanden, minder kalebassen, geen tips (' + ez + ' en ' + nm + ')');
  // het trucje: zand en dan verslaan
  await p.evaluate(() => { window._taai = setInterval(() => { invuln = 1; }, 50); world = -1500; });
  meld(await tot(() => bandieten.some(b => b.mpSoort === 'bandiet' && b.hp > 0), 8000), 'er is een bandiet');
  meld(await p.evaluate(() => { const o = bandieten.find(q => q.mpSoort === 'bandiet' && q.hp > 0); if (!o) return false; o.wijkZand = pvp.coop.t; mpcKill(o); return wijkS.truc; }), 'zand en dan verslaan: het trucje telt');
  await foto('09_truc');
  // de straat uit
  await p.evaluate(() => { mpEpVolgende(); });
  meld(await paneel('klaar'), 'uit: het paneel met de speerpunten'); await wacht(2800); await foto('10_klaar');
  meld(await p.evaluate(() => wijkPunten(0).length === 3 && !!document.querySelector('#wijkui .wkado')), 'drie speerpunten en iets nieuws voor Amir');
  await p.keyboard.press('Enter');
  meld(await speelt(), 'nog een keer'); await wacht(400);
  meld(await p.evaluate(() => pvp.coop.koop.rond === true), 'nu met Full Circle rondom');
  await p.evaluate(() => { wijkToon('start'); }); await p.keyboard.press('Escape'); await wacht(200);
  await p.evaluate(() => mpNaarLobby()); await wacht(600);
  meld(await p.evaluate(() => !pvp && document.getElementById('menuWijk').classList.contains('on')), 'eruit: terug in het menu van de reeks'); await foto('11_menu');
  // vanaf Mchanga
  await p.evaluate(() => { try { localStorage.setItem(AM_LES.sleutel, '9'); } catch (e) {} setLevel(TUT_LEVELS.indexOf(TUT_3), TUT_LEVELS); runReset(); beginPlay('normal'); });
  await tot(() => !laadWacht && running && am, 120000); await wacht(1500);
  await p.evaluate(() => { am.fase = 'vraag'; amLesPraat(AM_LES.tekst.hoofd, amLesHoofd()); amLesKies(3); }); await wacht(300); await foto('12_mchanga');
  await p.evaluate(() => amLesKies(2)); await wacht(300); meld(await p.evaluate(() => amLesS.pag[0] === AM_LES.tekst.klim[0] && amLesHoofd().length === 4), 'Mchanga legt de kramen en de luifels uit');
  await p.evaluate(() => amLesKies(1)); await wacht(300);
  meld(await p.evaluate(() => wijkS.soort === 'start'), 'Mchanga: door naar The Back Streets');
  await p.keyboard.press('Enter'); meld(await speelt(), 'en de straat begint'); await wacht(500);
  meld(await p.evaluate(() => WIJK_LEVELS.some(l => l.name === level.name) && !am), 'zonder de arenameester');
  console.log(fouten ? fouten + ' fouten' : 'alles goed'); await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
