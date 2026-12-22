// Proefrit voor de amuletquest van Bibi Shani (WARD, de Serpent Ward en de Scorpion Ward) in de sandbox: vinden (tas),
// Equip in het amuletvak, E bij Shani (de eerste keer met het keuzemenu van de slang, of de schorpioen zonder menu), de
// teller met eigen kills van de gebonden soort (de sapdruppel, het vakje in de buffrij), nog niet vol (een keer per bezoek),
// vol het ritueel, daarna wakker met het venster (wardOntwaakt) en immuun, Take off, Drop en weer oppakken met de stand, meer amuletten in de tas
// (elk een plek), hooguit een wakker (de vraag bij Shani, de vorige slaapt in), en de baaskist (een vak in plaats van het ding). node tools/amulet_test.js [map voor de afdrukken]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const shots = process.argv[2] || null;
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e){ r.writeHead(404); r.end(); return; }
    const t = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg', '.webp': 'image/webp' }[path.extname(f)] || 'application/octet-stream';
    r.writeHead(200, { 'Content-Type': t }); r.end(d); });
}).listen(0, async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const fouten = new Set(); let fout = 0;
  page.on('pageerror', e => fouten.add('fout: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/status of 404|ERR_TUNNEL|ERR_PROXY|net::ERR/.test(m.text())) fouten.add('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400 && /shani|ardhi/.test(r.url())) fouten.add(r.status() + ' ' + r.url()); });
  const ok = (naam, waar, info) => { console.log((waar ? 'OK   ' : 'FOUT ') + naam + (info !== undefined ? '  ' + JSON.stringify(info) : '')); if (!waar) fout++; };
  let n = 0;
  const schiet = async naam => { if (shots){ fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, String(n++).padStart(2, '0') + '_' + naam + '.png') }); } };
  const tot = async (f, arg, max = 10000) => { const t = Date.now(); while (Date.now() - t < max){ if (await page.evaluate(f, arg)) return true; await page.waitForTimeout(50); } return false; };
  const bijShani = () => page.evaluate(() => { world = shani.x + 150; ph = shani.h; onGround = true; jump = null; facing = -1; });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/amir-king-of-africa.html');
  await page.waitForFunction(() => typeof startSandbox === 'function');
  await page.waitForTimeout(1500);
  await page.evaluate(() => startSandbox());
  await page.addStyleTag({ content: '#sandbox{display:none!important}' });
  await page.waitForFunction(() => !laadWacht && running, null, { timeout: 120000 });
  await page.waitForTimeout(500);

  // vinden en dragen
  await page.evaluate(() => document.querySelector('.sbward[data-ward="slang"]').click());
  const tas = await page.evaluate(() => ({ lijst: invLijst().join(), naam: INV_DING[wardDing(wardTas()[0])].naam, st: wardTas()[0], plek: invGebruikt(), nieuw: nieuwIs(wardDing(wardTas()[0])) }));
  ok('gevonden: in de tas, slapend, telt een plek, nieuw', /ward/.test(tas.lijst) && tas.naam === 'Dormant Serpent Ward' && tas.plek === 1 && tas.nieuw, tas);
  await page.evaluate(() => invUIOpen());
  await page.evaluate(() => { const i = invLijst().findIndex(x => /^ward/.test(x)); invKeus = i; invUIToon(); document.getElementById('invgebruik').click(); });
  const eq = await page.evaluate(() => ({ aan: wardNu().aan, lijst: invLijst().join(), vak: document.querySelector('#invuitrust .invuit:nth-child(2) small').textContent, knop: document.getElementById('invgebruik').textContent, buff: buffs.has('ward') }));
  ok('Equip: in het amuletvak, uit de tas, Take off, een vakje in de buffrij', eq.aan && !/ward/.test(eq.lijst) && eq.vak === 'Dormant' && eq.knop === 'Take off' && eq.buff, eq);
  await schiet('tas_vak');
  await page.evaluate(() => invUIDicht());

  // bij Shani: de eerste keer, met het keuzemenu
  await page.evaluate(() => document.querySelector('[data-shani="zet"]').click());
  ok('Shani staat er', await tot(() => shani.plek === 'sb' && shani.a > 0.9, null, 60000));
  await bijShani();
  ok('E met het amulet: eerst het keuzemenu (Ask about the amulet of Talk), geen reeks', await page.evaluate(() => { eDruk(); const r = praatKeusAan && !shani.am && [...document.querySelectorAll('#praatkeusvakken b')].map(b => b.textContent).join('/') === 'Ask about the amulet/Talk'; praatKeusDicht(); return r; }));
  ok('E bij haar met het amulet: de reeks (modus eerst, keuze)', await page.evaluate(() => { const m = wardShaniModus(); eDruk(); praatKies(0); return m === 'eerst' && shani.am && shani.am.kies && shani.am.mijn; }));
  ok('het keuzemenu gaat open', await tot(() => wardKeusAan && document.getElementById('wardkeus').classList.contains('on'), null, 60000), await page.evaluate(() => shani.zeg));
  await schiet('keuzemenu');
  await page.evaluate(() => document.querySelectorAll('#wardkeusvakken .kistvak')[1].click());
  ok('gekozen: bound to the Moonwind Viper', await tot(() => shani.zeg && shani.zeg.includes('Moonwind'), null, 8000), await page.evaluate(() => shani.zeg));
  ok('klaar, terug in rust', await tot(() => !shani.am && shani.anim === 'idle', null, 20000));
  let st = await page.evaluate(() => Object.assign({}, wardNu(), { buff: buffs.get('ward') && buffs.get('ward').n }));
  const doel = await page.evaluate(() => WARD.doel);   // het doel uit het spel (nu 7), niet vast in de proef
  ok('gebonden aan knock, teller 0/' + doel.slang, st.b === 'knock' && st.n === 0 && st.buff === '0/' + doel.slang, st);

  // de teller: eigen kills van de gebonden soort, met het amulet in het vak
  const tel = await page.evaluate(() => {
    const kill = (kind, mijn) => { const s = makeSnake(kind); s.x = world - 200; s.base = ph; snakes.push(s); tlogVia = mijn ? 'test' : null; s.tlogT = 0; vijandDood(false, s); tlogVia = null; snakes.splice(snakes.indexOf(s), 1); return wardNu().n; };
    const uit = [kill('knock', true), kill('zwart', true), kill('knock', false)];
    const w = wardNu(); w.aan = false; { const s = makeSnake('knock'); s.x = world - 200; s.base = ph; snakes.push(s); tlogVia = 'test'; vijandDood(false, s); tlogVia = null; snakes.splice(snakes.indexOf(s), 1); uit.push(w.n); } w.aan = true; wardHud();
    uit.push(kill('knock', true));
    return { uit, drup: wardDrupen.length, buff: buffs.get('ward').n };
  });
  ok('telt alleen eigen kills van de Moonwind met het amulet in het vak', tel.uit.join() === '1,1,1,1,2' && tel.drup === 2 && tel.buff === '2/' + doel.slang, tel);
  await page.waitForTimeout(900); await schiet('sapdruppel');
  // nog niet vol: een keer per bezoek de reeks, daarna het gewone
  await tot(() => !shani.gesprek && !shani.am, null, 6000); await bijShani();
  ok('nog niet vol: E is de reeks (slaapt)', await page.evaluate(() => { eDruk(); praatKies(0); return shani.am && shani.am.modus === 'slaapt'; }));
  ok('it sleeps, terug in rust', await tot(() => !shani.am && shani.anim === 'idle', null, 30000), await page.evaluate(() => shani.zeg));
  ok('daarna dit bezoek weer gewoon praten', await page.evaluate(() => wardShaniModus() === null));
  // vol: het ritueel, daarna wakker en immuun
  await page.evaluate(() => { const s = wardNu(); s.n = wardDoel(s) - 1; wardZet(s); const k = makeSnake('knock'); k.x = world - 200; k.base = ph; snakes.push(k); tlogVia = 'test'; vijandDood(false, k); tlogVia = null; snakes.splice(snakes.indexOf(k), 1); });
  ok('de laatste kill: vol', await page.evaluate(() => wardVol(wardNu()) && wardShaniModus() === 'vol'));
  await tot(() => !shani.gesprek && !shani.am && !(shani.zegT > 0), null, 8000); await bijShani();
  await page.evaluate(() => { eDruk(); praatKies(0); });
  ok('E: het ritueel', await tot(() => shani.anim === 'amRitueel', null, 40000), await page.evaluate(() => shani.zeg));
  await tot(() => shaniFrameNr() >= 28, null, 4000); await schiet('ritueel');
  ok('het vliegt naar Amir: wakker', await tot(() => wardNu().w, null, 15000));
  ok('het venster van het wakkere amulet gaat open (wardOntwaakt)', await tot(() => wardOntwaaktAan, null, 5000));
  await schiet('venster_wakker');
  await page.keyboard.press('Enter');
  ok('Enter sluit het venster', await tot(() => !wardOntwaaktAan && !paused, null, 2000));
  st = await page.evaluate(() => ({ naam: wardNaam(wardNu()), imm: shaniImmuun('knock'), zwart: shaniImmuun('zwart'), buff: buffs.get('ward') && buffs.get('ward').n, modus: wardShaniModus() }));
  ok('Serpent Ward, immuun voor de Moonwind (niet de Nightfang), geen teller meer, E weer gewoon', st.naam === 'Serpent Ward' && st.imm && !st.zwart && st.buff == null && st.modus === null, st);
  await tot(() => !shani.am, null, 15000);
  // Take off, Drop en weer oppakken met de stand
  const drop = await page.evaluate(() => {
    invUIOpen(); invUit = 'amulet'; invUIToon(); document.getElementById('invgebruik').click();
    const af = { aan: !!wardNu(), imm: shaniImmuun('knock') };
    invKeus = invLijst().findIndex(x => /^ward/.test(x)); invUIToon(); document.getElementById('invweg').click(); document.getElementById('invweg').click(); invUIDicht();
    return { af, weg: !wardAlle().length, grond: losTassen.length && losTassen[losTassen.length - 1].d };
  });
  ok('Take off: niet meer immuun; Drop: op de grond met zijn stand', !drop.af.aan && !drop.af.imm && drop.weg && drop.grond && drop.grond.ward.w && drop.grond.ward.b === 'knock', drop);
  await page.evaluate(() => { const t = losTassen[losTassen.length - 1]; world = t.x; ph = t.h; });
  await page.waitForTimeout(300); await schiet('grond');
  ok('E pakt het weer op, wakker en gebonden', await page.evaluate(() => { losTasE(); const s = wardTas()[0]; return !!s && s.w && s.b === 'knock' && !s.aan; }));
  // meer amuletten: een tweede gaat mee en kost een plek, een tweede wakker amulet blijft liggen, een volle tas ook
  const meer = await page.evaluate(() => {
    const leg = st => losTasLeg(Math.round(world), Math.round(ph), { ward: st }), pak = st => { losTassen.length = 0; leg(st); losTasE(); return losTassen.length; };
    const uit = { tweede: pak(wardNieuw('slang')), n: wardAlle().length, plek: invGebruikt() };
    uit.wakker = pak(Object.assign(wardNieuw('schorpioen'), { b: 'schorpioen', n: 7, w: true })); uit.n2 = wardAlle().length;
    const kal = hppotionCarry; hppotionCarry += invMax() - invGebruikt(); uit.vol = pak(wardNieuw('schorpioen'));
    wardEquip(wardTas()[0].id); hppotionCarry++; uit.af = wardAf(); uit.wissel = wardEquip(wardTas()[0].id) && wardAlle().filter(o => o.aan).length;
    hppotionCarry = kal; losTassen.length = 0; invHud(); return uit; });
  ok('een tweede gaat mee (een plek), een tweede wakker of een volle tas niet; Take off niet met een volle tas, wisselen wel',
     meer.tweede === 0 && meer.n === 2 && meer.plek === 2 && meer.wakker === 1 && meer.n2 === 2 && meer.vol === 1 && meer.af === false && meer.wissel === 1, meer);
  // hooguit een wakker: de tweede is vol, Shani vraagt het eerst, daarna slaapt de eerste in (gebonden, op 0)
  await page.evaluate(() => { const l = wardAlle(), o = l.find(x => x.w), s = l.find(x => !x.w); s.b = 'zwart'; s.n = wardDoel(s); s.aan = true; wardZet(s); o.proef = 1; });
  await tot(() => !shani.gesprek && !shani.am && !(shani.zegT > 0), null, 8000); await bijShani();
  ok('vol met een ander wakker: eerst de vraag', await page.evaluate(() => { eDruk(); praatKies(0); return praatKeusAan && !shani.am && /fall asleep/.test(document.querySelector('#praatkeus strong').textContent); }));
  await schiet('inslapen_vraag');
  ok('Not now: er gebeurt niets', await page.evaluate(() => { praatKies(1); return !shani.am && !praatKeusAan && wardAlle().some(o => o.proef && o.w); }));
  await page.evaluate(() => { eDruk(); praatKies(0); praatKies(0); });
  ok('Wake this one: het nieuwe wakker, het oude slaapt gebonden op 0', await tot(() => { const o = wardAlle().find(o => o.proef); return wardNu().w && wardNu().b === 'zwart' && !o.w && o.n === 0 && o.b === 'knock'; }, null, 60000));
  await tot(() => wardOntwaaktAan, null, 5000); await page.keyboard.press('Enter');
  await tot(() => !shani.am, null, 15000);
  await page.evaluate(() => { losTassen.length = 0; });
  // de schorpioen: de eerste keer zonder menu
  await page.evaluate(() => { wardZet(null); wardGevonden('schorpioen', ''); wardEquip(); });
  await bijShani();
  await page.waitForTimeout(500);
  ok('schorpioen: E, de reeks zonder keuzemenu', await page.evaluate(() => { eDruk(); praatKies(0); return shani.am && shani.am.modus === 'eerst' && !shani.am.kies; }));
  ok('schorpioen: gebonden, teller op 0', await tot(() => !shani.am && wardNu().b === 'schorpioen', null, 60000), await page.evaluate(() => wardNu()));
  ok('schorpioen: een kill telt', await page.evaluate(() => { const s = { x: world - 200, base: ph, state: 'walk' }; scorps.push(s); tlogVia = 'test'; vijandDood(false, s); tlogVia = null; scorps.splice(scorps.indexOf(s), 1); return wardNu().n === 1 && buffs.get('ward').n === '1/' + WARD.doel.schorpioen; }));
  // het menu afbreken: niet gebonden
  await page.evaluate(() => { wardZet(null); wardGevonden('slang', ''); wardEquip(); });
  await tot(() => !shani.gesprek && !shani.am, null, 8000); await bijShani();
  await page.evaluate(() => { eDruk(); praatKies(0); });
  await tot(() => wardKeusAan, null, 60000);
  await page.keyboard.press('Escape');
  ok('Escape in het menu: niet gebonden, het gaat terug', await tot(() => !wardKeusAan && !shani.am && !wardNu().b, null, 15000), await page.evaluate(() => wardNu()));
  // stilstaan en overslaan met Enter (shaniAmVast, shaniAmSkip)
  const begin = async (soort, st) => {
    await page.evaluate(([soort, st]) => { wardZet(null); wardGevonden(soort, ''); wardEquip(); Object.assign(wardNu(), st || {}); shani.wardGezien = null; shani.zegT = 0; }, [soort, st]);
    await tot(() => !shani.gesprek && !shani.am && shani.anim === 'idle', null, 15000); await bijShani(); await page.waitForTimeout(200);
    await page.evaluate(() => { eDruk(); praatKies(0); });
  };
  await begin('slang');
  const x0 = await page.evaluate(() => world);
  await page.keyboard.down('ArrowRight'); await page.keyboard.press('ArrowUp'); await page.keyboard.press('i'); await page.waitForTimeout(700); await page.keyboard.up('ArrowRight');
  const vast = await page.evaluate(() => ({ x: world, op: !!jump, inv: invUIAan }));
  ok('tijdens de reeks: niet lopen, springen of de tas', Math.abs(vast.x - x0) < 2 && !vast.op && !vast.inv, vast);
  ok('de hint mag', await tot(() => shaniAmSkipMag(), null, 8000)); await page.waitForTimeout(100); await schiet('skip_hint');
  await page.keyboard.press('Enter');
  ok('Enter bij de slang: meteen het keuzemenu', await tot(() => wardKeusAan, null, 1500));
  await page.keyboard.press('3');
  ok('gekozen, en Enter slaat de rest over', await tot(() => wardNu().b === 'fosfor' && shaniAmSkipMag(), null, 1500), await page.evaluate(() => wardNu()));
  await page.keyboard.press('Enter');
  ok('klaar, gebonden en los', await page.evaluate(() => !shani.am && wardNu().b === 'fosfor' && !amirVast()));
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(400); await page.keyboard.up('ArrowRight');
  ok('daarna loopt hij weer', await page.evaluate(x => Math.abs(world - x) > 20, x0));
  await begin('schorpioen'); await tot(() => shaniAmSkipMag(), null, 8000); await page.keyboard.press('Enter');
  ok('schorpioen: Enter, meteen gebonden', await page.evaluate(() => !shani.am && wardNu().b === 'schorpioen'));
  await begin('schorpioen', { b: 'schorpioen', n: 99 }); await tot(() => shaniAmSkipMag(), null, 8000);
  await page.keyboard.press('Escape'); await page.waitForTimeout(200);
  ok('Escape pauzeert gewoon', await page.evaluate(() => paused)); await page.keyboard.press('Escape'); await page.waitForTimeout(200);
  await page.keyboard.press('Enter');
  ok('vol: Enter, meteen wakker', await page.evaluate(() => !shani.am && wardNu().w === true));
  ok('en het venster komt', await tot(() => wardOntwaaktAan, null, 4000)); await page.keyboard.press('Enter');
  // de buit van Reinier (BUIT): een op de drie een ding van Kivuli, anders een kalebas extra
  const rol = await page.evaluate(() => { buitZakken = {}; const l = Array.from({ length: 60 }, buitRol); buitZakken = {}; return { goud: l.every(x => x.goud === 15), ding: l.filter(x => x.item).length, extra: l.filter(x => !x.item).every(x => x.kalebas >= 2), kaal: buitInhoud({ goud: 15, item: null, kalebas: 2 }).map(x => x.s).join() }; });
  ok('de buit van Reinier: 15 goud, 20 van de 60 een ding, anders een kalebas extra en geen leeg vak', rol.goud && rol.ding === 20 && rol.extra && rol.kaal === 'kalebas', rol);
  // de baaskist: een vak in plaats van het ding van Kivuli
  const kist = await page.evaluate(() => { const v = buitInhoud({ goud: 30, item: 'bones', kalebas: 1, ward: 'schorpioen' }); return { s: v.map(x => x.s).join(), naam: buitNaam(v[0]), mag: buitMag(v[0], 0), plek: buitPlek(v[0]) }; });
  ok('de baaskist: het amulet in plaats van het ding, ook als je er al een hebt, een plek', kist.s === 'ward,kalebas' && kist.naam === 'Dormant Scorpion Ward' && kist.mag && kist.plek === 1, kist);
  ok('geen fouten', !fouten.size, [...fouten]);
  console.log(fout ? fout + ' FOUT' : 'alles goed');
  await browser.close(); srv.close(); process.exit(fout ? 1 : 0);
});
