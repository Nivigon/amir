// The Snake Pit (TUT_3, AM_LES): de les van de arenameester in de lege arena. Hij praat vanzelf (de intro en de eerste hyena).
// Eerst de vier dieren (AM_LES.dieren): gespeeld met echte toetsen (steken, rollen, werpen), met drie keer een fatale klap
// (niet dood, dezelfde ronde opnieuw zonder menu, een tip, een lichter dier). Dan de slangen:
// Fight! opent een beestenpoort met de slang van de ronde, alles dood is Round won! en een keuzelijst (opnieuw of de
// volgende), doodgaan geeft geen doodscherm maar "try again" bij dezelfde ronde, en na de Stoneglow staat het vinkje op
// The Snake Pit. Ook de knop Rites of the Hunt onder Single Player, en daarna de Challenge (Easy, Normal en Hard, dood in de
// Challenge, de titel Snake Stiller in de shop). Voor de eerste ronde
// van elk dier en voor elke slang komt de kaart (DIERKAART). Maakt schermafdrukken en meldt OK of FOUT.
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
  await p.evaluate(() => { localStorage.removeItem(AM_LES.sleutel); localStorage.removeItem(AM_LES.dierSleutel); localStorage.removeItem(TUT_SLEUTELS[TUT_LEVELS.indexOf(TUT_3)]); localStorage.removeItem(SLANG_OPSLAG.key); });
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
  meld(await p.evaluate(() => amLesS.pag[0] === AM_LES.tekst.intro[0] && amLesS.pag.includes(AM_LES.dieren[0].pag[0]) && !amLesS.pag.includes(AM_LES.rondes[0].pag[0])), 'de eerste keer: de intro en dan de eerste hyena, nog geen slang');
  await wacht(1200); await foto('1_intro');
  await p.evaluate(() => { world = amWx(am.px) + 2 * CHAR_H * nowScale(); }); await wacht(300); await foto('1b_looprand');
  await p.evaluate(() => { world = amWx(3100); }); await wacht(200);
  const naarMenu = async () => {
    for (let i = 0; i < 20 && !await p.evaluate(() => amMenuOpen() || dierKaartAan()); i++){ await p.evaluate(() => amTkAf()); await p.keyboard.press('e'); await wacht(30); }
    await wacht(500);
  };
  const kies = async i => { for (let j = 0; j < i; j++){ await p.keyboard.press('ArrowDown'); await wacht(60); } await p.keyboard.press('e'); await wacht(100); };
  await naarMenu();
  // na het verhaal geen Ready? maar de kaart van het dier (DIERKAART)
  const kaart = d => p.evaluate(d => { const el = document.getElementById('dierkaart'), K = AM_LES.kaarten[d];
    return !!el && el.textContent.includes(K.naam) && el.querySelectorAll('li').length === K.doe.length && el.querySelectorAll('li kbd').length >= K.doe.length && !/\[/.test(el.textContent)
      && el.querySelector('.dkna').getBoundingClientRect().bottom < el.querySelector('.dkonder').getBoundingClientRect().top; }, d);
  const volgorde = d => p.evaluate(d => AM_LES.kaarten[d].doe.map(x => x[0].split(' [')[0]).join('|'), d);
  const beweegt = async () => { const f = () => p.evaluate(() => { const c = document.querySelector('#dierkaart canvas'), d = c.getContext('2d').getImageData(0, 0, c.width / 2, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) n = (n * 31 + d[i]) % 1e9; return n; });
    const a = await f(); await wacht(300); return a !== await f(); };
  const start = async () => { await wacht(600); await p.keyboard.press('Enter'); await wacht(100); };
  meld(await kaart('hyena'), 'na het verhaal de kaart van de hyena: vier manieren met hun toetsen, alles past');
  meld(await beweegt(), 'het dier op de kaart beweegt');
  await p.keyboard.press('e'); const w0 = await p.evaluate(() => world); await p.keyboard.down('ArrowLeft'); await wacht(300); await p.keyboard.up('ArrowLeft');
  meld(await p.evaluate(w => dierKaartAan() && world === w && am.fase === 'vraag', w0), 'E slaat de kaart niet over, en Amir loopt niet');
  await p.keyboard.press('Escape'); await wacht(200);
  meld(await p.evaluate(() => !dierKaartAan() && !document.getElementById('dierkaart') && am.fase === 'idle' && am.zeg === AM_LES.tekst.nee), 'Escape op de kaart: Not yet');
  await p.evaluate(() => { amLesOpen('terug'); }); await naarMenu();
  meld(await kaart('hyena'), 'en daarna komt hij gewoon weer');
  await foto('2_ready');
  // ---- de vier dieren ----
  await p.evaluate(() => clearInterval(window._taai));
  const toets = async (k, ms) => { await p.keyboard.down(k); await wacht(ms || 40); await p.keyboard.up(k); };
  const dierEr = k => tot(k === 'hyena' ? () => hyenas.length === 1 && hyenas[0].amIn >= 1 && am.fase === 'vecht' : () => scorps.length === 1 && scorps[0].amIn >= 1 && am.fase === 'vecht', 12000);
  const binnen = () => p.evaluate(() => { const m = arnMaat(nowScale()), P = m.M.poorten; return [...hyenas, ...scorps].every(e => e.x > m.wx(P.l.binnen) && e.x < m.wx(P.r.binnen)); });
  const klap = () => p.evaluate(() => { invuln = 0; lives = 1; hurtPlayer(true); });
  await start();
  meld(await dierEr('hyena') && !await p.evaluate(() => dierKaartAan()) && await p.evaluate(() => amLesS.uit[0].poort === 1), 'ronde 1: een hyena uit de middelste poort');
  await foto('d1_hyena');
  // drie keer een fatale klap
  for (let n = 1; n <= 3; n++){
    await klap();
    meld(await p.evaluate(n => !dead && am.fase === 'opnieuw' && amLesS.val === n && lives === 0, n), 'fatale klap ' + n + ': niet dood, Mchanga roept het dier terug');
    await p.evaluate(() => { invuln = 0; hurtPlayer(true); }); // een tweede klap er vlak achteraan
    meld(await p.evaluate(n => !dead && amLesS.val === n, n), 'een tweede klap vlak erna telt niet');
    await wacht(700); await foto('d1_val' + n);
    meld(await p.evaluate(() => amDierVast() && !!amDierKniel() && spear), 'hij knielt en heeft zijn speer terug');
    if (n === 1) meld(await p.evaluate(() => am.zeg === AM_LES.tekst.opnieuw), 'de eerste keer: alleen de roep');
    else meld(await p.evaluate(n => am.zeg.includes(AM_LES.kaarten.hyena.tips[n - 2]), n), 'keer ' + n + ': met een tip van de kaart, telkens een andere');
    meld(await tot(() => hyenas.length === 0, 3000), 'de hyena is weg');
    meld(await tot(() => lives === levensStart(), 4000), 'de levens zijn weer vol');
    if (n === 3){ await tot(() => amTkKlaar(), 9000); await foto('d1_tip'); }
    meld(await tot(() => am.fase === 'vecht', 12000) && await p.evaluate(() => !document.getElementById('dead').classList.contains('on')), 'dezelfde ronde begint vanzelf, zonder menu');
    meld(await dierEr('hyena') && await p.evaluate(n => amLesS.dier === 0 && !!hyenas[0].teleT === (n >= 3), n), n >= 3 ? 'vanaf de derde keer: een lichtere hyena' : 'weer een gewone hyena');
  }
  // een speler in de pagina zelf (elk beeld kijken, met toetsen): via playwright komt een druk te laat. steek: steken zodra hij
  // rent; zwaai: laag zwaaien als hij uitrust; rol: een keer eronderdoor rollen; worp: ver weg blijven en werpen, en rollen als een charge dichtbij is
  await p.evaluate(() => { window._speel = async (wat, max) => {
    const raf = () => new Promise(r => requestAnimationFrame(r)), op = (k, t) => window.dispatchEvent(new KeyboardEvent(t, { key: k, bubbles: true }));
    const slaap = ms => new Promise(r => setTimeout(r, ms)), tik = async (k, ms) => { op(k, 'keydown'); await slaap(ms); op(k, 'keyup'); };
    const t0 = performance.now();
    while (performance.now() - t0 < max){
      await raf(); const e = amLesS.lijst[0];
      if (am.fase === 'gewonnen') return true;
      if (am.fase !== 'vecht' || !e || !amLesLeeft(e) || e.amIn < 1) continue;
      const d = Math.abs(e.x - world), naar = (world - e.x) * e.dir > 0, k = e.x > world ? 'ArrowRight' : 'ArrowLeft', rent = e.state === 'storm' || e.state === 'charge';
      if (!spear && wat !== 'rol'){ if (spearX != null){ if (Math.abs(spearX - world) > 60) await tik(spearX > world ? 'ArrowRight' : 'ArrowLeft', 60); else await tik('e', 40); } continue; }
      if (rent && naar && d < 400 && wat !== 'steek'){ const l = lives; op(k, 'keydown'); await tik('v', 40); op(k, 'keyup'); await slaap(900); if (wat === 'rol') return lives === l; continue; }
      if (!rent && Math.sign(e.x - world) !== facing){ await tik(k, 40); continue; }
      if (wat === 'steek' && rent && naar){ await tik('f', 30); await slaap(300); }
      if (wat === 'worp' && e.state === 'walk' && d >= 780 && d <= 1250){ await tik('f', 250); await slaap(600); }   // ver weg: raak
      else if (wat === 'worp' && e.state === 'walk' && d > 1250) await tik(k, 80);
      else if (wat === 'worp' && (e.state === 'walk' || e.state === 'rest') && d < 780){ const weg = k === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft'; op('Shift', 'keydown'); await tik(weg, 300); op('Shift', 'keyup'); }
      if (wat === 'zwaai' && e.state === 'rest'){ if (d > 200) await tik(k, 60); else { op('ArrowDown', 'keydown'); await slaap(150); await tik('f', 30); await slaap(350); op('ArrowDown', 'keyup'); } }
    } return false; }; });
  meld(await p.evaluate(() => _speel('steek', 40000)) && await tot(() => am.fase === 'gewonnen', 3000), 'gespeeld: steken op het moment dat hij komt wint ronde 1 (' + await p.evaluate(() => amLesS.val) + ' keer gevallen)');
  await wacht(500); await foto('d1_won');
  meld(await tot(() => am.fase === 'vraag' && amLesS.pag[0] === AM_LES.dieren[0].win, 6000), 'zijn winregel');
  await naarMenu(); await foto('d2_keuze');
  meld(await p.evaluate(() => amOpties().join('|') === 'Not yet|The Hyena|Hyena: another gate  (new)'), 'de keuze: opnieuw of de tweede hyena');
  meld(await p.evaluate(() => !slangLokaal().length && !localStorage.getItem(AM_LES.sleutel) && localStorage.getItem(AM_LES.dierSleutel) === '1'), 'de stand staat onder de eigen sleutel, niets in de slangen-opslag');
  // ronde 2: eronderdoor rollen, dan omdraaien en steken
  await kies(2); await naarMenu();
  meld(await p.evaluate(() => amOpties().join('|') === 'Not yet|Fight!|How to beat it'), 'de tweede ronde van hetzelfde dier: geen kaart vanzelf, wel een rij om hem terug te zien'); await foto('d2_menu');
  await kies(2); meld(await kaart('hyena'), 'How to beat it: de kaart'); await start();
  meld(await dierEr('hyena') && await p.evaluate(() => amLesS.uit[0].poort !== 1), 'ronde 2: een hyena uit een zijpoort');
  const rolt = p.evaluate(() => _speel('rol', 40000)); if (await tot(() => !!rol, 40000)) await foto('d2_rol');
  meld(await rolt, 'de rol (V) onder zijn bek door kost geen leven');
  await wacht(700);
  meld(await tot(() => ['komen', 'dreigen', 'telegraaf'].includes(amLesS.lijst[0].state), 9000) && await binnen(), 'hij komt terug en blijft in de arena');
  meld(await p.evaluate(() => _speel('steek', 50000)) && await tot(() => am.fase === 'gewonnen', 3000), 'dan omdraaien en steken wint ronde 2');
  await tot(() => am.fase === 'vraag', 6000); await naarMenu();
  // ronde 3: de schorpioen op afstand
  await p.evaluate(() => { world = amWx(3100); });
  await kies(3); await naarMenu();
  meld(await kaart('scorp') && await volgorde('scorp') === 'Roll through it|Throw your spear|Swing low|Jump over it', 'de kaart van de schorpioen: rollen bovenaan, springen onderaan'); await start();
  meld(await dierEr('scorp') && await p.evaluate(() => Math.abs(amWx(AM.poorten[amLesS.uit[0].poort]) - world) >= Math.max(...AM.poorten.map(q => Math.abs(amWx(q) - world))) - 1), 'ronde 3: een schorpioen uit de verste poort');
  await wacht(300); await foto('d3_scorp');
  // naar hem toe tot hij je ziet, en van ver werpen
  meld(await p.evaluate(() => _speel('worp', 60000)) && await tot(() => am.fase === 'gewonnen', 3000), 'gespeeld: van ver werpen wint ronde 3 (' + await p.evaluate(() => amLesS.val) + ' keer gevallen)');
  await tot(() => am.fase === 'vraag', 6000); await naarMenu(); await foto('d4_keuze');
  meld(await p.evaluate(() => amOpties().length === 5 && amOpties()[4] === 'Scorpion: up close  (new)'), 'vijf rijen in de keuze');
  // ronde 4: dichtbij; hij chargeert terwijl een speer nog vliegt en de klap is fataal
  await kies(4); await naarMenu(); await kies(1);
  meld(await dierEr('scorp') && await p.evaluate(() => Math.abs(amWx(AM.poorten[amLesS.uit[0].poort]) - world) <= Math.min(...AM.poorten.map(q => Math.abs(amWx(q) - world))) + 1), 'ronde 4: uit de dichtstbijzijnde poort');
  await foto('d4_scorp');
  meld(await p.evaluate(() => hyenas.length === 0), 'de lijken van de hyena\'s zijn weg');
  meld(await p.evaluate(() => scorps.length === 1 && scorps[0].doodT == null), 'het lijk van de vorige schorpioen is weg');
  meld(await tot(() => scorps[0] && scorps[0].state === 'charge', 9000), 'hij chargeert');
  await p.evaluate(() => { facing = -Math.sign(scorps[0].x - world) || 1; }); await toets('f', 300); await wacht(120);
  await p.evaluate(() => { if (am.fase === 'vecht'){ invuln = 0; lives = 1; hurtPlayer(true); } });
  meld(await p.evaluate(() => am.fase === 'opnieuw' && !jav && spear && spearX === null), 'fataal met een speer in de lucht: de speer is terug in zijn hand');
  await wacht(600); await foto('d4_val');
  meld(await dierEr('scorp') && await p.evaluate(() => scorps.length === 1 && amLesS.val === 1), 'een nieuwe schorpioen, een tegelijk');
  // tegen de zijpoort: hij rent niet eindeloos op zijn plek
  await p.evaluate(() => { const m = arnMaat(nowScale()); world = m.wx(m.M.poorten.r.binnen) - 40; scorps[0].x = world - 700; scorps[0].home = scorps[0].x; scorps[0].state = 'walk'; scorps[0].dir = 1; scorps[0].cool = 0; window._taai = setInterval(() => { invuln = 1; }, 50); });
  meld(await tot(() => scorps[0].state === 'charge', 6000) && await tot(() => scorps[0].state === 'rest', 4000) && await binnen(), 'een charge tegen de zijpoort stopt, binnen de arena');
  await p.evaluate(() => { clearInterval(window._taai); world = amWx(1900); });
  meld(await p.evaluate(() => _speel('worp', 60000)) && await tot(() => am.fase === 'gewonnen', 3000), 'gespeeld: rollen, wegrennen, omdraaien en werpen wint ronde 4 (' + await p.evaluate(() => amLesS.val) + ' keer gevallen)');
  await wacht(500); await foto('d4_won');
  meld(await p.evaluate(() => am.bannerSub === 'The snakes are next' && !tutIsGehaald(TUT_LEVELS.indexOf(TUT_3)) && !amChOpen() && !slangLokaal().length), 'de dieren klaar: geen vinkje, geen Challenge, niets in de slangen-opslag');
  await tot(() => am.fase === 'vraag', 6000); await naarMenu();
  meld(await p.evaluate(() => amOpties().join('|') === 'Not yet|The beasts|Nightfang  (new)'), 'nu de slangen (' + await p.evaluate(() => amOpties().join('|')) + ')');
  await kies(2);
  meld(await p.evaluate(() => amLesS.dier === null && amLesS.pag[0] === AM_LES.tekst.slangen[0] && amLesS.pag.includes(AM_LES.rondes[0].pag[0])), 'de slangen-intro en dan de Nightfang');
  await p.evaluate(() => { world = amWx(3100); window._taai = setInterval(() => { invuln = 1; }, 50); });
  await naarMenu();
  meld(await kaart('zwart') && await p.evaluate(() => document.querySelector('#dierkaart .dkkop').textContent === 'How to beat it') && await beweegt(), 'na zijn verhaal de kaart van de Nightfang, en hij beweegt'); await foto('2_kaart_zwart');
  await p.keyboard.press('Escape'); await wacht(200);
  meld(await p.evaluate(() => !dierKaartAan() && am.fase === 'idle' && am.zeg === AM_LES.tekst.nee), 'Escape op de kaart van een slang: Not yet');
  await p.evaluate(() => { amLesOpen('terug'); }); await naarMenu(); await kies(2); await naarMenu();
  meld(await kaart('zwart'), 'en wie hem weer kiest krijgt hem opnieuw');
  await start();
  meld(await tot(() => am.fase === 'vecht', 1500), 'Start: de ronde begint');
  meld(await tot(() => snakes.length === 1 && snakes[0].kind === 'zwart', 6000), 'uit de middelste poort komt een Nightfang (de zwarte slang)');
  await wacht(1200); await foto('3_nightfang');
  await p.evaluate(() => { for (const s of snakes){ s.state = 'dying'; s.flash = 0.25; } });
  meld(await tot(() => am.fase === 'gewonnen', 3000), 'dood: Round won!');
  await wacht(500); await foto('4_won');
  meld(await tot(() => am.fase === 'vraag' && amLesS.pag[0] === AM_LES.rondes[0].win, 6000), 'hij zegt de winregel en vraagt wat nu');
  await naarMenu();
  meld(await p.evaluate(() => amOpties().join('|') === 'Not yet|The beasts|Nightfang|Moonwind Vipers  (new)'), 'de keuze: de Nightfang opnieuw of de Moonwind Vipers (' + await p.evaluate(() => amOpties().join('|')) + ')');
  await foto('5_keuze');
  await kies(3);
  meld(await p.evaluate(() => amLesS.r === 1 && amLesS.pag[0] === AM_LES.rondes[1].pag[0]), 'de uitleg van de Moonwind Viper');
  await naarMenu();
  meld(await kaart('knock') && await p.evaluate(() => document.querySelector('#dierkaart .dkkop').textContent === 'How to beat them') && await beweegt(), 'de kaart van de Moonwind Vipers, How to beat them'); await foto('5_kaart_knock');
  await start();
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
  await naarMenu();
  meld(await p.evaluate(() => amOpties().join('|') === 'Not yet|Fight!|How to beat them'), 'na een val: Ready?, met de kaart als rij');
  await kies(2); meld(await kaart('knock'), 'How to beat them: de kaart'); await start();
  meld(await tot(() => snakes.filter(s => s.kind === 'knock').length === 2, 8000), 'weer twee Moonwind Vipers');
  await p.evaluate(() => { for (const s of snakes){ s.state = 'dying'; s.flash = 0.25; } });
  meld(await tot(() => am.fase === 'vraag' && amLesS.pag[0] === AM_LES.rondes[1].win, 9000), 'gewonnen, en de keuze');
  await naarMenu();
  meld(await p.evaluate(() => amOpties().length === 5 && amOpties()[4] === 'Stoneglow  (new)'), 'nu staat de Stoneglow erbij');
  await foto('7b_keuze5');
  await kies(4); await naarMenu();
  meld(await kaart('fosfor') && await beweegt(), 'de kaart van de Stoneglow'); await foto('7_kaart_fosfor');
  await start();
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
  meld(await p.evaluate(() => !dierKaartAan()), 'de Challenge heeft geen kaart');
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
  // wie de slangen al had, zonder de dieren: niets verplicht, alles los te kiezen
  await p.evaluate(() => { localStorage.removeItem(AM_LES.dierSleutel); });
  meld(await p.evaluate(() => amChOpen() && amLesRondes().map(k => k.t).join('|') === 'Not yet|The beasts|Nightfang|Moonwind Vipers|Stoneglow' && amDierRondes().length === 5), 'wie de slangen al haalde: de dieren los te kiezen, de slangen blijven open');
  meld(await p.evaluate(() => { localStorage.setItem(AM_LES.sleutel, '1'); localStorage.setItem(SLANG_OPSLAG.key, '["les1"]'); return amLesRondes().map(k => k.t).join('|') === 'Not yet|The beasts|Nightfang|Moonwind Vipers  (new)' && amDierRondes().every(k => !/new/.test(k.t)); }), 'wie halverwege de slangen was, gaat daar verder');
  console.log(fouten ? fouten + ' FOUT' : 'alles OK');
  await b.close(); srv.close(); process.exit(fouten ? 1 : 0);
});
