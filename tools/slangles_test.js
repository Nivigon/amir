// The Snake Pit (TUT_3, AM_LES): de les van de arenameester in de lege arena. Hij praat vanzelf (de intro en de Nightfang),
// Fight! opent een beestenpoort met de slang van de ronde, alles dood is Round won! en een keuzelijst (opnieuw of de
// volgende), doodgaan geeft geen doodscherm maar "try again" bij dezelfde ronde, en na de Stoneglow staat het vinkje op
// The Snake Pit. Ook de knop Rites of the Hunt onder Single Player, en daarna de Challenge (Easy, Normal en Hard, dood in de
// Challenge, de titel Snake Stiller in de shop). Maakt schermafdrukken en meldt OK of FOUT.
//   node tools/slangles_test.js [uitmap]   (standaard /tmp/slangles)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), UIT = process.argv[2] || '/tmp/slangles';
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
  p.on('pageerror', e => { fouten++; console.log('fout:', e.message); });
  p.on('response', r => { if (r.status() === 404) { fouten++; console.log('404:', r.url()); } });
  const foto = n => p.screenshot({ path: UIT + '/' + n + '.png' });
  const wacht = ms => p.waitForTimeout(ms);
  const tot = (f, ms) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof setLevel === 'function' && typeof TUT_LEVELS !== 'undefined', null, { timeout: 120000 }); await wacht(1500);
  await p.evaluate(() => { localStorage.removeItem(AM_LES.sleutel); localStorage.removeItem(TUT_SLEUTELS[TUT_LEVELS.indexOf(TUT_3)]); localStorage.removeItem(SLANG_OPSLAG.key); });
  // het menu: een knop onder Single Player met de drie lessen erachter
  await p.evaluate(() => { tutKnopToon(); showMenu('menuChoose'); });
  meld(await p.evaluate(() => !document.getElementById('menuChoose').contains(document.getElementById('btnTutorial'))
    && !!document.getElementById('btnRites')), 'onder Single Player staat Rites of the Hunt, niet meer de losse lessen');
  await p.evaluate(() => document.getElementById('btnRites').click()); await wacht(300);
  meld(await p.evaluate(() => document.getElementById('menuRites').classList.contains('on')
    && ['btnTutorial', 'btnTutorial2', 'btnTutorial3'].every(id => document.getElementById('menuRites').contains(document.getElementById(id)))),
    'Rites of the Hunt: The First Hunt, The Spear en The Snake Pit');
  await foto('0_menu');
  await p.evaluate(() => { setLevel(TUT_LEVELS.indexOf(TUT_3), TUT_LEVELS); runReset(); beginPlay('normal'); });
  await p.waitForFunction(() => !laadWacht && running && am, null, { timeout: 120000 });
  await p.evaluate(() => { const h = document.getElementById('hint'); if (h) h.style.display = 'none'; window._taai = setInterval(() => { invuln = 1; }, 50); });
  meld(await p.evaluate(() => imgReady(arnImgs.leeg) && arnAchter() === arnImgs.leeg), 'de lege arena is geladen');
  meld(await p.evaluate(() => !amPub.bron), 'geen geroezemoes van publiek');
  meld(await tot(() => am.fase === 'vraag', 6000), 'hij begint vanzelf te praten');
  meld(await p.evaluate(() => amLesS.pag[0] === AM_LES.tekst.intro[0] && amLesS.pag.includes(AM_LES.rondes[0].pag[0])), 'de eerste keer: de intro en dan de Nightfang');
  await wacht(1200); await foto('1_intro');
  await p.evaluate(() => { world = amWx(am.px) + 2 * CHAR_H * nowScale(); }); await wacht(300); await foto('1b_looprand');
  await p.evaluate(() => { world = amWx(3100); }); await wacht(200);
  const naarMenu = async () => {
    for (let i = 0; i < 20 && !await p.evaluate(() => amMenuOpen()); i++){ await p.evaluate(() => amTkAf()); await p.keyboard.press('e'); await wacht(30); }
    await wacht(500);
  };
  const kies = async i => { for (let j = 0; j < i; j++){ await p.keyboard.press('ArrowDown'); await wacht(60); } await p.keyboard.press('e'); await wacht(100); };
  await naarMenu();
  meld(await p.evaluate(() => am.cur === 0 && amOpties().join('|') === 'Not yet|Fight!'), 'het menu: Not yet en Fight!, de cursor op Not yet');
  await foto('2_ready');
  await kies(1);
  meld(await tot(() => am.fase === 'vecht', 1500), 'Fight!: de ronde begint');
  meld(await tot(() => snakes.length === 1 && snakes[0].kind === 'zwart', 6000), 'uit de middelste poort komt een Nightfang (de zwarte slang)');
  await wacht(1200); await foto('3_nightfang');
  await p.evaluate(() => { for (const s of snakes){ s.state = 'dying'; s.flash = 0.25; } });
  meld(await tot(() => am.fase === 'gewonnen', 3000), 'dood: Round won!');
  await wacht(500); await foto('4_won');
  meld(await tot(() => am.fase === 'vraag' && amLesS.pag[0] === AM_LES.rondes[0].win, 6000), 'hij zegt de winregel en vraagt wat nu');
  await naarMenu();
  meld(await p.evaluate(() => amOpties().join('|') === 'Not yet|Nightfang|Moonwind Vipers  (new)'), 'de keuze: de Nightfang opnieuw of de Moonwind Vipers (' + await p.evaluate(() => amOpties().join('|')) + ')');
  await foto('5_keuze');
  await kies(2);
  meld(await p.evaluate(() => amLesS.r === 1 && amLesS.pag[0] === AM_LES.rondes[1].pag[0]), 'de uitleg van de Moonwind Viper');
  await naarMenu(); await kies(1);
  meld(await tot(() => snakes.filter(s => s.kind === 'knock').length === 2, 8000), 'twee Moonwind Vipers (knock) uit twee poorten');
  await wacht(800); await foto('6_moonwind');
  // doodgaan: geen doodscherm, dezelfde ronde opnieuw met "try again"
  await p.evaluate(() => { clearInterval(window._taai); invuln = 0; lives = 0; amirSterf(); });
  await wacht(1500);
  meld(await p.evaluate(() => !document.getElementById('dead').classList.contains('on')), 'geen doodscherm');
  meld(await tot(() => am && am.fase === 'vraag' && amLesS.pag[0] === AM_LES.tekst.dood, 12000), 'opnieuw: "' + await p.evaluate(() => AM_LES.tekst.dood) + '"');
  meld(await p.evaluate(() => !dead && amLesS.r === 1 && snakes.length === 0 && lives > 0), 'Amir staat weer, dezelfde ronde, geen slangen meer');
  await p.evaluate(() => { window._taai = setInterval(() => { invuln = 1; }, 50); });
  await wacht(800); await foto('7_dood');
  await naarMenu(); await kies(1);
  meld(await tot(() => snakes.filter(s => s.kind === 'knock').length === 2, 8000), 'weer twee Moonwind Vipers');
  await p.evaluate(() => { for (const s of snakes){ s.state = 'dying'; s.flash = 0.25; } });
  meld(await tot(() => am.fase === 'vraag' && amLesS.pag[0] === AM_LES.rondes[1].win, 9000), 'gewonnen, en de keuze');
  await naarMenu();
  meld(await p.evaluate(() => amOpties().length === 4 && amOpties()[3] === 'Stoneglow  (new)'), 'nu staat de Stoneglow erbij');
  await kies(3); await naarMenu(); await kies(1);
  meld(await tot(() => fosforSlangen.length === 3, 8000), 'drie Stoneglow (fosfor)');
  await wacht(1500); await foto('8_stoneglow');
  // het trucje alleen als Amir ze aankijkt (fosforKijkt, overal)
  meld(await p.evaluate(() => { const L = fosforSlangen; facing = Math.sign(L[0].x - world); const a = fosforKijkt(L); facing = -facing; const b2 = fosforKijkt(L); return a && !b2; }), 'het trucje werkt alleen als Amir ze aankijkt');
  await p.evaluate(() => { for (const s of fosforSlangen){ s.state = 'dood'; s.t = 0; } });
  meld(await tot(() => am.fase === 'gewonnen', 3000) && await p.evaluate(() => am.banner === 'Snake Pit conquered!' && tutIsGehaald(TUT_LEVELS.indexOf(TUT_3))), 'de laatste ronde: Snake Pit conquered! en het vinkje');
  await wacht(600); await foto('9_klaar');
  meld(await tot(() => am.fase === 'vraag', 6000) && await p.evaluate(() => amLesS.pag.includes(AM_LES.tekst.chOpen) && amOpties().join('|') === 'Not yet|A lesson|The Challenge|Into the Back Streets'),
    'daarna gaat de Challenge open: een les of de Challenge');
  await naarMenu(); await p.keyboard.press('Escape'); await wacht(200);
  meld(await p.evaluate(() => am.fase === 'idle' && am.zeg === AM_LES.tekst.nee), 'Esc: Not yet, hij wacht');
  await p.evaluate(() => { world = amWx(am.px) + 0.8 * CHAR_H * nowScale(); }); await wacht(300);
  await p.keyboard.press('e'); await wacht(1500); await p.keyboard.press('e'); await wacht(200);
  meld(await p.evaluate(() => am.fase === 'vraag' && amLesS.pag[0] === AM_LES.tekst.hoofd), 'onder hem: E praat weer');
  await foto('10_onder');
  // ---- de Challenge ----
  const dood = () => p.evaluate(() => { for (const s of snakes){ s.state = 'dying'; s.flash = 0.25; } for (const s of fosforSlangen){ s.state = 'dood'; s.t = 0; } });
  const soorten = () => p.evaluate(() => amLesS.lijst.map(e => fosforSlangen.includes(e) ? 'fosfor' : e.kind));
  await naarMenu(); await kies(2); await naarMenu();
  meld(await p.evaluate(() => amOpties().length === 4 && amOpties()[3].indexOf('Snake Stiller') > 0), 'de Challenge: Easy, Normal en Hard (met de titel erbij)');
  await foto('11_challenge');
  await kies(1);
  const easy = [];
  for (let r = 0; r < 3; r++){
    meld(await tot(() => am.fase === 'vecht' && amLesS.uit.every(u => u.st === 'uit'), 9000), 'Easy ronde ' + (r + 1) + ': de slang is er');
    const k = [...new Set(await soorten())]; easy.push(k.join('+'));
    if (r === 0){ await wacht(600); await foto('12_easy'); }
    await dood();
    if (r < 2) meld(await tot(() => am.fase === 'tussen', 3000), 'Round won, de volgende ronde komt');
  }
  meld(easy.every(k => !k.includes('+')) && new Set(easy).size === 3, 'Easy: elke ronde een andere soort (' + easy.join(', ') + ')');
  meld(await tot(() => am.fase === 'gewonnen', 3000) && await p.evaluate(() => am.banner === 'Challenge won!' && slangHeeft('easy')), 'Easy gewonnen en bewaard');
  meld(await tot(() => am.fase === 'vraag' && amLesS.pag[0] === AM_LES.tekst.chWin.easy, 6000), 'hij zegt het, en weer zijn menu');
  // Normal: per ronde twee verschillende
  const plan = await p.evaluate(() => amChPlan('normal').map(r => r.map(u => u.k + '@' + u.poort)));
  meld(plan.every(r => r.length === 2 && r[0].split('@')[0] !== r[1].split('@')[0] && r[0].split('@')[1] !== r[1].split('@')[1]), 'Normal: elke ronde twee verschillende uit twee poorten (' + plan.map(r => r.join(' ')).join(' | ') + ')');
  const hplan = await p.evaluate(() => amChPlan('hard').map(r => r.map(u => u.k + '@' + u.poort)));
  meld(hplan.every(r => r.length === 4 && r.filter(x => x.startsWith('groen')).length === 1 && new Set(r.slice(0, 3).map(x => x.split('@')[1])).size === 3),
    'Hard: drie poorten met de drie gevaarlijke, en een zandslang erbij (' + hplan.map(r => r.join(' ')).join(' | ') + ')');
  // Hard, en doodgaan in de Challenge: terug naar zijn menu
  await naarMenu(); await kies(2); await naarMenu(); await kies(3);
  meld(await tot(() => am.fase === 'vecht' && amLesS.uit.every(u => u.st === 'uit'), 9000), 'Hard ronde 1: alles is eruit');
  await wacht(500); await foto('13_hard');
  meld((await soorten()).length === 6, 'Hard: zes vijanden in beeld (drie slangen, een zandslang en de Stoneglow als drie)');
  await p.evaluate(() => { clearInterval(window._taai); invuln = 0; lives = 0; amirSterf(); });
  meld(await tot(() => am && am.fase === 'vraag' && amLesS.pag[0] === AM_LES.tekst.chDood, 12000) && await p.evaluate(() => amOpties().join('|') === 'Not yet|A lesson|The Challenge|Into the Back Streets'),
    'dood in de Challenge: terug naar zijn menu');
  await p.evaluate(() => { window._taai = setInterval(() => { invuln = 1; }, 50); });
  await naarMenu(); await kies(2); await naarMenu();
  await p.evaluate(() => { lives = 1; drawLives(); });
  await kies(3);
  meld(await p.evaluate(() => lives === levensStart()), 'een nieuwe Challenge: de levens weer vol');
  await tot(() => am.fase === 'vecht' && amLesS.uit.every(u => u.st === 'uit'), 9000); await dood(); await tot(() => am.fase === 'tussen', 3000);
  await p.evaluate(() => { lives = 1; drawLives(); });
  await tot(() => am.fase === 'vecht', 9000);
  meld(await p.evaluate(() => lives === 1), 'tussen de rondes van de Challenge: de levens blijven zoals ze zijn');
  for (let r = 1; r < 3; r++){ await tot(() => am.fase === 'vecht' && amLesS.uit.every(u => u.st === 'uit'), 9000); await dood(); if (r < 2) await tot(() => am.fase === 'tussen', 3000); }
  meld(await tot(() => am.fase === 'gewonnen', 3000) && await p.evaluate(() => slangHeeft('hard') && !!document.getElementById('slangtitel')), 'Hard gewonnen: de kaart met de titel Snake Stiller');
  await wacht(700); await foto('14_titel');
  meld(await p.evaluate(() => ppTitels().includes('Snake Stiller') && !PP.titels.includes('Snake Stiller')), 'de titel staat bij je titels, en is niet te rollen');
  await p.evaluate(() => document.querySelector('#slangtitel button').click());
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
